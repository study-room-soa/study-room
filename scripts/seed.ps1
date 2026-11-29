param(
    [string]$BaseUrl = "http://localhost/api",
    [string]$Email = "seed@studyroom.si",
    [string]$Password = "seed-studyroom-2026"
)

$ErrorActionPreference = "Stop"

function Send-Json {
    param([string]$Method, [string]$Path, $Body, [string]$Token)

    $headers = @{}
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }

    $params = @{
        Method      = $Method
        Uri         = "$BaseUrl$Path"
        Headers     = $headers
        ContentType = "application/json; charset=utf-8"
    }
    if ($null -ne $Body) {
        $params["Body"] = [System.Text.Encoding]::UTF8.GetBytes(($Body | ConvertTo-Json -Depth 5))
    }

    Invoke-RestMethod @params
}

try {
    Send-Json POST "/users/register" @{ name = "Seed Uporabnik"; email = $Email; password = $Password } | Out-Null
    Write-Host "Ustvarjen uporabnik $Email"
} catch {
    if ($_.Exception.Response.StatusCode.value__ -ne 409) { throw }
}

$token = (Send-Json POST "/users/login" @{ email = $Email; password = $Password }).token

$existingCount = (Send-Json GET "/buildings" $null $token).Count
if ($existingCount -gt 0) {
    Write-Host "Stavbe že obstajajo ($existingCount), seed je preskočen."
    exit 0
}

$buildings = @(
    @{
        name    = "Glavna stavba FERI"
        address = "Koroška cesta 46, 2000 Maribor"
        rooms   = @(
            @{ name = "Tiha soba G2-12"; capacity = 4; floor = 1; description = "Majhna tiha soba z oknom na park. Primerna za samostojno učenje in pripravo na izpite." },
            @{ name = "Skupinska soba G2-15"; capacity = 8; floor = 1; description = "Velika miza, tabla in zaslon za deljenje prenosnika. Idealna za projektno delo v skupini." },
            @{ name = "Seminarska učilnica G3-04"; capacity = 24; floor = 2; description = "Svetla učilnica s projektorjem, primerna za vaje, predstavitve in študijske skupine." },
            @{ name = "Računalniška učilnica G3-10"; capacity = 20; floor = 2; description = "Dvajset računalnikov z razvojnimi orodji in hitrim omrežjem." }
        )
    },
    @{
        name    = "Univerzitetna knjižnica"
        address = "Gospejna ulica 10, 2000 Maribor"
        rooms   = @(
            @{ name = "Bralni kotiček K1"; capacity = 2; floor = 0; description = "Udoben kotiček z naslanjači ob knjižnih policah. Za branje in mirno delo." },
            @{ name = "Študijska soba K2-03"; capacity = 6; floor = 2; description = "Zaprta soba v drugem nadstropju, stran od glavnega hrupa knjižnice." }
        )
    },
    @{
        name    = "Predavalnični center"
        address = "Smetanova ulica 17, 2000 Maribor"
        rooms   = @(
            @{ name = "Predavalnica P-1"; capacity = 60; floor = 0; description = "Sodobna predavalnica z ozvočenjem, primerna za večje študijske skupine in demonstracije." },
            @{ name = "Projektna soba P-21"; capacity = 10; floor = 2; description = "Soba s steno za lepljive listke in dvema zaslonoma za timsko delo." }
        )
    }
)

foreach ($building in $buildings) {
    $created = Send-Json POST "/buildings" @{ name = $building.name; address = $building.address } $token
    Write-Host "Stavba: $($building.name)"

    foreach ($room in $building.rooms) {
        $body = @{
            buildingId  = $created.id
            name        = $room.name
            capacity    = $room.capacity
            floor       = $room.floor
            description = $room.description
        }
        Send-Json POST "/rooms" $body $token | Out-Null
        Write-Host "  Učilnica: $($room.name)"
    }
}

Write-Host "Seed je končan."
