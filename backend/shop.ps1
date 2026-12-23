param(
  [Parameter(Mandatory)][ValidateSet('approve','issue')][string]$Action,
  [Parameter(Mandatory)][ValidatePattern('^\+923[0-9]{9}\z')][string]$Phone,
  [ValidatePattern('^[a-zA-Z0-9._:-]{3,100}\z')][string]$Reference
)
$ErrorActionPreference = 'Stop'
if ($Action -eq 'approve' -and !$Reference) { throw 'Supply the unique payment reference.' }
if ($Action -eq 'issue' -and $Reference) { throw 'Use only the phone number to issue a code.' }
$command = "cd /opt/naap && docker compose exec -T api node server.mjs $Action $Phone"
if ($Reference) { $command += " $Reference" }
ssh.exe -o BatchMode=yes -o StrictHostKeyChecking=yes oracle $command
if ($LASTEXITCODE -ne 0) { throw 'Operation failed. Verify payment status before retrying with the same reference.' }
