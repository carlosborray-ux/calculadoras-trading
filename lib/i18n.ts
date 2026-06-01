export type Lang = 'es' | 'en'

const T: Record<string, { es: string; en: string }> = {
  // App
  title:              { es: 'Calculadoras de Trading', en: 'Trading Calculators' },
  subtitle:           { es: 'Herramientas financieras para traders', en: 'Financial tools for traders' },
  lang_toggle:        { es: 'English', en: 'Español' },

  // Tabs
  tab_compound:       { es: '📈 Interés Compuesto', en: '📈 Compound Interest' },
  tab_equity:         { es: '📉 Simulador de Curvas', en: '📉 Equity Simulator' },
  tab_parciales:      { es: '⚖️ Parciales', en: '⚖️ Partial Closes' },
  tab_proyeccion:     { es: '💰 Proyección', en: '💰 Projection' },
  tab_drawdown:       { es: '🩸 Recuperación DD', en: '🩸 DD Recovery' },

  // Compound
  initial_capital:    { es: 'Capital inicial', en: 'Initial capital' },
  interest_rate:      { es: 'Tasa de interés', en: 'Interest rate' },
  annual:             { es: 'Anual', en: 'Annual' },
  monthly:            { es: 'Mensual', en: 'Monthly' },
  weekly:             { es: 'Semanal', en: 'Weekly' },
  daily:              { es: 'Diaria', en: 'Daily' },
  comp_freq:          { es: 'Frecuencia de capitalización', en: 'Compounding frequency' },
  years:              { es: 'Años', en: 'Years' },
  months:             { es: 'Meses', en: 'Months' },
  contributions:      { es: 'Aportes regulares (opcional)', en: 'Regular contributions (optional)' },
  none:               { es: 'Ninguno', en: 'None' },
  deposit:            { es: 'Depósito', en: 'Deposit' },
  withdrawal:         { es: 'Retiro', en: 'Withdrawal' },
  amount:             { es: 'Monto', en: 'Amount' },
  frequency:          { es: 'Frecuencia', en: 'Frequency' },
  quarterly:          { es: 'Trimestral', en: 'Quarterly' },
  yearly:             { es: 'Anual', en: 'Annual' },
  annual_increase:    { es: 'Incremento anual del aporte', en: 'Annual contribution increase' },
  annual_increase_sub:{ es: 'Se suma este monto al aporte cada año', en: 'This amount is added to the contribution each year' },
  future_value:       { es: 'Valor futuro de la inversión', en: 'Future investment value' },
  total_interest:     { es: 'Total interés ganado', en: 'Total interest earned' },
  initial_balance:    { es: 'Balance inicial', en: 'Initial balance' },
  ror:                { es: 'Retorno total (RoR)', en: 'Total return (RoR)' },
  double_time:        { es: 'Tiempo para doblar la inversión', en: 'Time to double investment' },
  breakdown:          { es: 'Desglose', en: 'Breakdown' },
  year_col:           { es: 'Año', en: 'Year' },
  month_col:          { es: 'Mes', en: 'Month' },
  interest_col:       { es: 'Interés', en: 'Interest' },
  accrued_col:        { es: 'Interés acumulado', en: 'Accrued interest' },
  balance_col:        { es: 'Balance', en: 'Balance' },
  enter_values:       { es: 'Ingresa un capital y una tasa para ver los resultados', en: 'Enter a capital and rate to see results' },

  // Equity Simulator
  sim_title:          { es: 'Parámetros de la estrategia', en: 'Strategy parameters' },
  win_rate:           { es: 'Win Rate (%)', en: 'Win Rate (%)' },
  avg_rr:             { es: 'RR promedio', en: 'Average RR' },
  trades_week:        { es: 'Trades por semana', en: 'Trades per week' },
  active_weeks:       { es: 'Semanas activas / año', en: 'Active weeks / year' },
  simulations:        { es: 'Simulaciones', en: 'Simulations' },
  run_sim:            { es: 'Correr simulación', en: 'Run simulation' },
  running:            { es: 'Corriendo...', en: 'Running...' },

  // Parciales
  parc_title:         { es: 'Calculadora de Cierres Parciales', en: 'Partial Close Calculator' },
  parc_sub:           { es: '¿Vale la pena dejar correr el runner?', en: 'Is it worth letting the runner run?' },
  entry_price:        { es: 'Precio de entrada', en: 'Entry price' },
  sl_price:           { es: 'Precio del SL', en: 'SL price' },
  tp1_price:          { es: 'Precio TP1', en: 'TP1 price' },
  tp2_price:          { es: 'Precio TP2 / objetivo runner', en: 'TP2 / runner target price' },
  position_size:      { es: 'Tamaño de posición', en: 'Position size' },
  trade_direction:    { es: 'Dirección del trade', en: 'Trade direction' },
  long:               { es: 'Long (compra)', en: 'Long (buy)' },
  short:              { es: 'Short (venta)', en: 'Short (sell)' },
  close_pct:          { es: '¿Qué % cierras en TP1?', en: 'What % do you close at TP1?' },

  // Proyección
  proy_title:         { es: 'Proyección de Rendimiento', en: 'Performance Projection' },
  account_size:       { es: 'Tamaño de cuenta ($)', en: 'Account size ($)' },
  risk_per_trade:     { es: 'Riesgo por trade ($)', en: 'Risk per trade ($)' },
  expectation:        { es: 'Expectación por trade', en: 'Expectation per trade' },
  kelly:              { es: 'Kelly óptimo', en: 'Optimal Kelly' },
  breakeven_rr:       { es: 'TP/SL mín. (break-even)', en: 'Min TP/SL (break-even)' },
  breakeven_wr:       { es: 'WR mín. (break-even)', en: 'Min WR (break-even)' },
  per_week:           { es: 'Por semana', en: 'Per week' },
  per_month:          { es: 'Por mes', en: 'Per month' },
  per_year:           { es: 'Por año', en: 'Per year' },
  total_trades:       { es: 'Trades totales', en: 'Total trades' },
  winning_trades:     { es: 'Trades ganados', en: 'Winning trades' },
  gross_won:          { es: 'Bruto ganado', en: 'Gross won' },
  gross_lost:         { es: 'Bruto perdido', en: 'Gross lost' },

  // Drawdown
  dd_title:           { es: 'Calculadora de recuperación', en: 'Recovery Calculator' },
  dd_capital:         { es: 'Capital inicial ($)', en: 'Initial capital ($)' },
  dd_slider:          { es: 'Drawdown', en: 'Drawdown' },
  dd_lost:            { es: 'Capital perdido', en: 'Capital lost' },
  dd_remaining:       { es: 'Capital restante', en: 'Remaining capital' },
  dd_pct_needed:      { es: '% necesario para recuperar', en: '% needed to recover' },
  dd_usd_needed:      { es: 'Monto a recuperar ($)', en: 'Amount to recover ($)' },
  dd_ref_title:       { es: '📊 Tabla de referencia — Protecting capital is easier than recovering capital', en: '📊 Reference table — Protecting capital is easier than recovering capital' },
  dd_col_dd:          { es: 'Drawdown', en: 'Drawdown' },
  dd_col_lost:        { es: 'Capital perdido', en: 'Capital lost' },
  dd_col_remaining:   { es: 'Capital restante', en: 'Remaining capital' },
  dd_col_recovery:    { es: '% para recuperar', en: '% to recover' },
  dd_col_difficulty:  { es: 'Dificultad', en: 'Difficulty' },
  dd_click_hint:      { es: 'Haz clic en cualquier fila para ver el cálculo en detalle arriba ↑', en: 'Click any row to see the detailed calculation above ↑' },
  dd_low:             { es: 'Baja', en: 'Low' },
  dd_moderate:        { es: 'Moderada', en: 'Moderate' },
  dd_high:            { es: 'Alta', en: 'High' },
  dd_very_high:       { es: 'Muy alta', en: 'Very high' },
  dd_extreme:         { es: 'Extrema', en: 'Extreme' },
  dd_insight_low:     { es: '✅ Drawdown manejable. Con disciplina y tu win rate actual se puede recuperar en pocas semanas.', en: '✅ Manageable drawdown. With discipline and your current win rate it can be recovered in a few weeks.' },
  dd_insight_mid:     { es: '⚠️ Drawdown significativo. Necesitas generar más del que perdiste para volver al punto de partida. Reduce el tamaño de posición.', en: '⚠️ Significant drawdown. You need to generate more than you lost to get back to the starting point. Reduce position size.' },
  dd_insight_high:    { es: '🔴 Drawdown grave. Recuperar requiere casi el doble del esfuerzo que bajar. Es momento de parar, revisar y resetear el sistema.', en: '🔴 Severe drawdown. Recovery requires almost double the effort it took to fall. Time to stop, review, and reset.' },
  dd_insight_critical:{ es: '🚨 Drawdown crítico. La cuenta está severamente dañada. Recuperar puede tomar meses o años. Prioridad: proteger el capital restante.', en: '🚨 Critical drawdown. The account is severely damaged. Recovery may take months or years. Priority: protect remaining capital.' },

  // Freq labels
  freq_daily:         { es: 'Diario (365/año)', en: 'Daily (365/yr)' },
  freq_weekly:        { es: 'Semanal (52/año)', en: 'Weekly (52/yr)' },
  freq_monthly:       { es: 'Mensual (12/año)', en: 'Monthly (12/yr)' },
  freq_quarterly:     { es: 'Trimestral (4/año)', en: 'Quarterly (4/yr)' },
  freq_semiannual:    { es: 'Semestral (2/año)', en: 'Semiannual (2/yr)' },
  freq_annual:        { es: 'Anual (1/año)', en: 'Annual (1/yr)' },

  // Sim stats
  max_dd:             { es: 'Mayor drawdown máximo', en: 'Largest maximum drawdown' },
  avg_dd:             { es: 'Drawdown promedio', en: 'Average drawdown' },
  min_equity:         { es: 'Equity mínima alcanzada', en: 'Minimum equity reached' },
  max_equity:         { es: 'Equity máxima alcanzada', en: 'Maximum equity reached' },
  avg_return:         { es: 'Rendimiento promedio', en: 'Average return' },
  romad:              { es: 'Return on Max Drawdown', en: 'Return on Max Drawdown' },
  max_win_streak:     { es: 'Máx. consecutivos ganados', en: 'Max consecutive wins' },
  max_loss_streak:    { es: 'Máx. consecutivos perdidos', en: 'Max consecutive losses' },
  positive_sims:      { es: 'simulaciones positivas', en: 'positive simulations' },
  breakeven_sims:     { es: 'break even', en: 'break even' },
  negative_sims:      { es: 'simulaciones negativas', en: 'negative simulations' },

  // Direction
  dir_rate:           { es: 'Tasa', en: 'Rate' },
  dir_effective:      { es: 'Tasa efectiva anual', en: 'Effective annual rate' },
}

export function useT(lang: Lang) {
  return (key: string): string => {
    const entry = T[key]
    if (!entry) return key
    return entry[lang] ?? entry.es
  }
}

export function t(key: string, lang: Lang): string {
  const entry = T[key]
  if (!entry) return key
  return entry[lang] ?? entry.es
}
