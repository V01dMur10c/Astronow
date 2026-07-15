; AstroNow Windows installer (Inno Setup 6)
; Build: 1) double-click build_exe.bat first  2) open this file in Inno Setup and click Compile
;        Output: dist\AstroNow-Setup-0.9.0.exe

#define MyAppName "AstroNow"
#define MyAppVersion "0.9.0"
#define MyAppExeName "AstroNow.exe"

[Setup]
AppId={{8E1A7C42-ASTRONOW-0900}}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
UninstallDisplayIcon={app}\{#MyAppExeName}
OutputDir=dist
OutputBaseFilename={#MyAppName}-Setup-{#MyAppVersion}
SetupIconFile=assets\icon.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
; user data lives next to exe -> install per-user to keep it writable
PrivilegesRequired=lowest
DefaultDirName={localappdata}\{#MyAppName}

[Languages]
Name: "chinesesimplified"; MessagesFile: "compiler:Default.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Files]
Source: "dist\AstroNow\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion
; keep userdata on upgrade: never overwrite existing archives/config
Source: "dist\AstroNow\userdata\*"; DestDir: "{app}\userdata"; Flags: recursesubdirs onlyifdoesntexist uninsneveruninstall skipifsourcedoesntexist

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#MyAppName}}"; Flags: nowait postinstall skipifsilent
