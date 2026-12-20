' APP Control d'Obres · V87.735 · Fa la còpia del núvol sense obrir cap finestra (l'Héctor, 20/12/2026: «això de la captura per què surt?»).
' La tasca programada crida:  wscript.exe "<aquesta carpeta>\copia-nuvol-amagada.vbs" "<ruta de node.exe>"
' Espera que la còpia acabi i torna el seu codi de sortida (0 = bé). El resultat continua apuntat a registre.txt de cada carpeta de còpies.
Option Explicit
Dim sh, fso, carpeta, arrel, node, ordre, rc
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
carpeta = fso.GetParentFolderName(WScript.ScriptFullName)          ' ...\app-control-obres\tools\copies
arrel = fso.GetParentFolderName(fso.GetParentFolderName(carpeta))  ' ...\app-control-obres
If WScript.Arguments.Count > 0 Then node = WScript.Arguments(0) Else node = "node"
sh.CurrentDirectory = arrel
ordre = """" & node & """ """ & carpeta & "\copia-nuvol.mjs"""
rc = sh.Run(ordre, 0, True)   ' 0 = sense finestra, True = espera que acabi
WScript.Quit rc
