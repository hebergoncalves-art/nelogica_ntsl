[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string] $Destino
)

$ErrorActionPreference = 'Stop'
$fonte = Join-Path (Split-Path -Parent $PSScriptRoot) 'src/indicadores/engolfos-footprint.ntsl'
$regra = [IO.File]::ReadAllText($fonte).Replace("`r`n", "`n")

function Substituir-Ancora([string] $Conteudo, [string] $Ancora, [string] $Trecho) {
    $indice = $Conteudo.IndexOf($Ancora, [StringComparison]::Ordinal)
    if ($indice -lt 0 -or $indice -ne $Conteudo.LastIndexOf($Ancora, [StringComparison]::Ordinal)) {
        throw "A regra Hebim mudou e a ancora do alarme nao e unica: $Ancora"
    }
    $Conteudo.Replace($Ancora, $Trecho)
}

$variaveis = @'
var
  corAlarmeConfirmada, corAlarmeAnterior, avaliacaoFechada, avaliacaoAnterior : Integer;
  ultimaDataObservada, ultimaHoraObservada : Integer;
  aguardaAlarme : Boolean;
'@
$regra = Substituir-Ancora $regra "`nvar`n" "`n$variaveis`n"

$leitura = @'
begin
  corAlarmeAnterior := corAlarmeConfirmada[1];
  avaliacaoAnterior := avaliacaoFechada[1];
  corAlarmeConfirmada := -2;
  avaliacaoFechada := 0;
  compra := AgressionVolBuy;
'@
$regra = Substituir-Ancora $regra "begin`n  compra := AgressionVolBuy;" $leitura
$regra = Substituir-Ancora $regra "    if not LastBarOnChart then`n    begin`n" "    if not LastBarOnChart then`n    begin`n      avaliacaoFechada := 1;`n"

$publicacao = @'
      if (cor >= 0) and (ladoPublicado <> 0) then
        corAlarmeConfirmada := cor;
    end
    else
    begin
      if (Date <> ultimaDataObservada) or (Time <> ultimaHoraObservada) then
      begin
        // A primeira barra observada fixa a referencia sem emitir alerta.
        aguardaAlarme := (barraAtual > 0) and (ultimaDataObservada > 0)
          and (dataAnterior = ultimaDataObservada) and (horaAnterior = ultimaHoraObservada)
          and ((Date > dataAnterior) or ((Date = dataAnterior) and (Time > horaAnterior)));
        ultimaDataObservada := Date;
        ultimaHoraObservada := Time;
      end;

      // O Profit pode reavaliar a barra fechada e a sucessora em mais de um tick.
      if aguardaAlarme and (avaliacaoAnterior = 1) then
      begin
        aguardaAlarme := False;
        if corAlarmeAnterior >= 0 then
          Alert(corAlarmeAnterior);
      end;
    end;
'@
$ancoraVisual = @'
      // PUBLICACAO VISUAL
      if cor >= 0 then
      begin
        PaintBar(cor);
        if (ladoPublicado = 0) or MostrarRotulos then
        begin
          if ladoPublicado = 1 then
            PlotText(rotulo, cor, 0, fonteRotulo)
          else
            PlotText(rotulo, cor, 2, fonteRotulo);
        end;
      end;
    end;
'@
$ancoraVisual = $ancoraVisual.Replace("`r`n", "`n")
$regra = Substituir-Ancora $regra $ancoraVisual $publicacao

$caminho = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Destino)
$bytes = [Text.Encoding]::UTF8.GetBytes($regra)
$arquivo = [IO.File]::Open($caminho, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write)
try {
    $arquivo.Write($bytes, 0, $bytes.Length)
}
finally {
    $arquivo.Dispose()
}
Get-FileHash -LiteralPath $caminho -Algorithm SHA256
