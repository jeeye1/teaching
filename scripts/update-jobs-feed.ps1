# 진로 관련 정보 자동 수집
# 고려대 GSC Career 게시판과 서울시글로벌센터 '취업' 프로그램 목록을 읽어 data/jobs-feed.json 으로 저장합니다.
# GitHub Actions(.github/workflows/jobs-feed.yml)가 매일 아침 실행합니다. 이 컴퓨터에서도 실행해 볼 수 있습니다:
#   powershell -ExecutionPolicy Bypass -File scripts\update-jobs-feed.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'data\jobs-feed.json'
$ua = 'Mozilla/5.0 (compatible; lecture-homepage-feed/1.0)'
$today = (Get-Date).Date

function Get-Text([string]$s) {
  # 태그 제거 + HTML 엔티티 해제 + 공백 정리
  $s = [regex]::Replace($s, '<[^>]+>', ' ')
  $s = [System.Net.WebUtility]::HtmlDecode($s)
  return ([regex]::Replace($s, '\s+', ' ')).Trim()
}

$items = New-Object System.Collections.ArrayList
$errors = New-Object System.Collections.ArrayList

# ---------- 고려대 GSC Career ----------
# 보여 줄 분류: 채용 공고, 진로 프로그램 (문화·행사 등은 제외)
$gscCats = @{ 'Job Openings' = '채용'; 'Career-Related Programs' = '진로 프로그램'; 'Internship' = '인턴십' }
try {
  $base = 'https://gsc.korea.ac.kr/gsc/Life/Career/Career.do'
  $html = (Invoke-WebRequest -UseBasicParsing -UserAgent $ua -TimeoutSec 30 -Uri "$base`?mode=list&articleLimit=30&article.offset=0").Content
  $tbody = [regex]::Match($html, '<tbody>([\s\S]*?)</tbody>').Groups[1].Value
  $seen = @{}
  foreach ($row in [regex]::Matches($tbody, '<tr[^>]*>([\s\S]*?)</tr>')) {
    $tds = [regex]::Matches($row.Groups[1].Value, '<td[^>]*>([\s\S]*?)</td>') | ForEach-Object { $_.Groups[1].Value }
    if ($tds.Count -lt 5) { continue }
    $cat = Get-Text $tds[1]
    if (-not $gscCats.ContainsKey($cat)) { continue }
    $a = [regex]::Match($tds[2], '<a href="[^"]*articleNo=(\d+)[^"]*">([\s\S]*?)</a>')
    if (-not $a.Success) { continue }
    $no = $a.Groups[1].Value
    if ($seen.ContainsKey($no)) { continue }   # 상단 고정 공지와 일반 목록에 두 번 나오는 글
    $seen[$no] = $true
    $posted = (Get-Text $tds[$tds.Count - 1]) -replace '\.', '-'
    # D-DAY 칸 = 신청 마감(또는 행사일)까지 남은 날. D-5 → 5일 뒤, D+3 → 3일 전, D-DAY → 오늘
    $deadline = ''
    $dd = [regex]::Match((Get-Text $tds[3]), 'D\s*([-+])\s*(\d+)|D-DAY', 'IgnoreCase')
    if ($dd.Success) {
      $n = if ($dd.Groups[2].Success) { [int]$dd.Groups[2].Value } else { 0 }
      if ($dd.Groups[1].Value -eq '+') { $n = -$n }
      if ($n -lt 0) { continue }   # 마감이 지난 공고는 넣지 않음
      $deadline = $today.AddDays($n).ToString('yyyy-MM-dd')
    }
    [void]$items.Add([ordered]@{
      source   = '고려대 GSC'
      category = $gscCats[$cat]
      title    = Get-Text $a.Groups[2].Value
      url      = "$base`?mode=view&articleNo=$no"
      posted   = $posted
      deadline = $deadline
    })
  }
} catch { [void]$errors.Add("GSC: $($_.Exception.Message)") }

# ---------- 서울시글로벌센터 취업 프로그램 ----------
try {
  $html = (Invoke-WebRequest -UseBasicParsing -UserAgent $ua -TimeoutSec 30 -Method Post `
    -Uri 'https://global.seoul.go.kr/hmpg/ecpr/prgm/prgmListPgng.do' `
    -Body @{ prgrm_se_cd = 'EM'; miv_pageNo = '1'; miv_pageSize = '30' }).Content
  foreach ($m in [regex]::Matches($html, "goPrgmDetail\('([^']+)',\s*'([^']+)'\)[\s\S]*?</a>")) {
    $block = $m.Value
    $title = Get-Text ([regex]::Match($block, '<strong[^>]*>([\s\S]*?)</strong>').Groups[1].Value)
    $period = Get-Text ([regex]::Match($block, '신청기간</span>\s*<p>([\s\S]*?)</p>').Groups[1].Value)
    $state = Get-Text ([regex]::Match($block, 'program-state[^>]*>([\s\S]*?)<').Groups[1].Value)
    $dates = [regex]::Matches($period, '\d{4}-\d{2}-\d{2}') | ForEach-Object { $_.Value }
    $end = if ($dates) { @($dates)[-1] } else { '' }
    # 신청이 끝난 프로그램은 넣지 않음
    if ($state -match '마감') { continue }
    if ($end -and ([datetime]$end) -lt $today) { continue }
    [void]$items.Add([ordered]@{
      source   = '서울시글로벌센터'
      category = '취업 프로그램'
      title    = $title
      url      = "https://global.seoul.go.kr/hmpg/ecpr/prgm/prgmDetail.do?prgrm_no=$($m.Groups[1].Value)&cntr_no=$($m.Groups[2].Value)"
      posted   = if ($dates) { @($dates)[0] } else { '' }
      deadline = $end
    })
  }
} catch { [void]$errors.Add("서울시글로벌센터: $($_.Exception.Message)") }

# 두 곳 모두 실패하면 이전 파일을 그대로 두고 실패로 끝냄 (GitHub이 실패 알림을 보냄)
if ($errors.Count -ge 2) { $errors | ForEach-Object { Write-Error $_ -ErrorAction Continue }; exit 1 }

$sorted = @($items | Sort-Object -Property @{ Expression = { $_.posted }; Descending = $true }, @{ Expression = { $_.url }; Descending = $true })

# 목록이 지난번과 같으면 파일을 건드리지 않음 (불필요한 업로드 방지)
$itemsJson = ConvertTo-Json -InputObject $sorted -Depth 5 -Compress
if (Test-Path $out) {
  $old = Get-Content $out -Raw -Encoding UTF8 | ConvertFrom-Json
  if ((ConvertTo-Json -InputObject @($old.items) -Depth 5 -Compress) -eq $itemsJson -and $errors.Count -eq 0) { "no change ($($sorted.Count) items)"; exit 0 }
}
$feed = [ordered]@{
  updated = (Get-Date).ToString('yyyy-MM-dd HH:mm')
  errors  = @($errors)
  items   = $sorted
}
New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null
$json = ConvertTo-Json -InputObject $feed -Depth 5
[IO.File]::WriteAllText($out, $json, (New-Object System.Text.UTF8Encoding($false)))
"saved $($sorted.Count) items to data/jobs-feed.json" + $(if ($errors.Count) { " (errors: $($errors -join '; '))" } else { '' })
