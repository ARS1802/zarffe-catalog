$ErrorActionPreference = 'Stop'

try {
    $projectDir = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
    $nodePath = (Get-Command node.exe -CommandType Application).Source
    $serverPath = Join-Path $projectDir 'model/server/Server.js'
    # Start-Process junta os argumentos; as aspas preservam caminhos com espaços.
    $server = Start-Process -FilePath $nodePath -ArgumentList ('"' + $serverPath + '"') -WorkingDirectory $projectDir -Verb RunAs -Wait -PassThru
    exit $server.ExitCode
} catch {
    [Console]::Error.WriteLine("Não foi possível iniciar o servidor: " + $_.Exception.Message)
    exit 1
}
