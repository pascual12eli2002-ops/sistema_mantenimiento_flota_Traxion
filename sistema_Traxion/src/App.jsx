
import { useMemo, useState } from 'react'
import './App.css'

const initialVehicles = [
  { id: 1, economicNumber: 'T-1034', type: 'Tractocamión', brand: 'Kenworth', model: 'T680', year: 2019, base: 'CDMX', odometer: 186500, kmSinceService: 14500, serviceInterval: 12000, dailyUse: 450, recentFailures: 2, brakes: 'warning', tires: 'good', oil: 'warning', faultCodes: 'P0420', risk: 86 },
  { id: 2, economicNumber: 'T-1052', type: 'Tractocamión', brand: 'Volvo', model: 'VNL', year: 2018, base: 'Guadalajara', odometer: 210000, kmSinceService: 16000, serviceInterval: 12000, dailyUse: 500, recentFailures: 2, brakes: 'critical', tires: 'warning', oil: 'warning', faultCodes: '', risk: 85 },
  { id: 3, economicNumber: 'B-2262', type: 'Autobús', brand: 'Irizar', model: 'i6', year: 2016, base: 'CDMX', odometer: 198000, kmSinceService: 14000, serviceInterval: 12000, dailyUse: 350, recentFailures: 1, brakes: 'warning', tires: 'warning', oil: 'good', faultCodes: '', risk: 78 },
  { id: 4, economicNumber: 'B-2231', type: 'Autobús', brand: 'Mercedes-Benz', model: 'Torino', year: 2017, base: 'Saltillo', odometer: 145000, kmSinceService: 9500, serviceInterval: 12000, dailyUse: 300, recentFailures: 1, brakes: 'warning', tires: 'good', oil: 'good', faultCodes: '', risk: 67 },
  { id: 5, economicNumber: 'V-3118', type: 'Van', brand: 'Mercedes', model: 'Sprinter', year: 2019, base: 'Querétaro', odometer: 132000, kmSinceService: 13000, serviceInterval: 12000, dailyUse: 250, recentFailures: 1, brakes: 'warning', tires: 'warning', oil: 'good', faultCodes: '', risk: 66 },
  { id: 6, economicNumber: 'T-1021', type: 'Tractocamión', brand: 'Freightliner', model: 'Cascadia', year: 2021, base: 'Monterrey', odometer: 98000, kmSinceService: 8000, serviceInterval: 12000, dailyUse: 400, recentFailures: 1, brakes: 'good', tires: 'good', oil: 'good', faultCodes: '', risk: 54 },
  { id: 7, economicNumber: 'T-1063', type: 'Tractocamión', brand: 'Kenworth', model: 'T680', year: 2020, base: 'Veracruz', odometer: 87000, kmSinceService: 6500, serviceInterval: 12000, dailyUse: 350, recentFailures: 0, brakes: 'good', tires: 'warning', oil: 'good', faultCodes: '', risk: 51 },
  { id: 8, economicNumber: 'V-3090', type: 'Van', brand: 'Ford', model: 'Transit', year: 2022, base: 'Querétaro', odometer: 42000, kmSinceService: 3000, serviceInterval: 10000, dailyUse: 180, recentFailures: 0, brakes: 'good', tires: 'good', oil: 'good', faultCodes: '', risk: 18 },
]

const emptyForm = {
  economicNumber: '',
  type: 'Tractocamión',
  brand: '',
  model: '',
  year: '',
  base: '',
  odometer: '',
  kmSinceService: '',
  serviceInterval: '',
  dailyUse: '',
  faultCodes: '',
  recentFailures: '0',
  brakes: 'good',
  tires: 'good',
  oil: 'good',
}

const navigation = [
  { label: 'Panel', icon: '▦' },
  { label: 'Flota', icon: '▣' },
  { label: 'Evaluar riesgo', icon: '◉' },
  { label: 'Plan preventivo', icon: '▤' },
  { label: 'Órdenes de trabajo', icon: '🔧' },
]

function getRiskLevel(score) {
  if (score >= 65) return 'Alto'
  if (score >= 40) return 'Medio'
  return 'Bajo'
}

function calculateRisk(vehicle) {
  const interval = Math.max(Number(vehicle.serviceInterval) || 1, 1)
  const km = Number(vehicle.kmSinceService) || 0
  const failures = Number(vehicle.recentFailures) || 0

  let score = Math.min((km / interval) * 35, 45)
  score += Math.min(failures * 10, 30)

  const conditionPoints = {
    good: 0,
    warning: 10,
    critical: 20,
  }

  score += conditionPoints[vehicle.brakes] || 0
  score += conditionPoints[vehicle.tires] || 0
  score += conditionPoints[vehicle.oil] || 0

  if (vehicle.faultCodes.trim()) score += 10

  return Math.min(Math.round(score), 100)
}

function getNextService(vehicle) {
  const remaining = Number(vehicle.serviceInterval) - Number(vehicle.kmSinceService)

  if (remaining <= 0) return 'Vencido'

  const dailyUse = Number(vehicle.dailyUse)
  if (!dailyUse) return `${remaining.toLocaleString('es-MX')} km`

  const days = Math.ceil(remaining / dailyUse)
  return days <= 1 ? '1 día' : `${days} días`
}

function RiskBadge({ score }) {
  const level = getRiskLevel(score)
  return (
    <span className={`risk-badge risk-${level.toLowerCase()}`}>
      <span className="risk-dot" />
      {level}
    </span>
  )
}


function RiskEvaluation({ vehicles, onEvaluate, evaluationHistory }) {
  const [selectedId, setSelectedId] = useState(
    vehicles.length ? String(vehicles[0].id) : ''
  )
  const [result, setResult] = useState(null)

  const vehicle = vehicles.find((item) => String(item.id) === selectedId)

  function evaluateVehicle() {
    if (!vehicle) return

    const score = calculateRisk(vehicle)
    const level = getRiskLevel(score)

    const factors = [
      {
        name: 'Kilometraje desde el último servicio',
        detail: `${Number(vehicle.kmSinceService).toLocaleString('es-MX')} de ${Number(vehicle.serviceInterval).toLocaleString('es-MX')} km`,
        status: Number(vehicle.kmSinceService) >= Number(vehicle.serviceInterval) ? 'Crítico' : 'Revisar',
        active: Number(vehicle.kmSinceService) >= Number(vehicle.serviceInterval) * 0.8,
      },
      {
        name: 'Historial de fallas',
        detail: `${vehicle.recentFailures} falla(s) reciente(s)`,
        status: Number(vehicle.recentFailures) > 0 ? 'Revisar' : 'Normal',
        active: Number(vehicle.recentFailures) > 0,
      },
      {
        name: 'Sistema de frenos',
        detail: vehicle.brakes === 'good' ? 'Sin observaciones reportadas' : 'Requiere atención',
        status: vehicle.brakes === 'critical' ? 'Crítico' : vehicle.brakes === 'warning' ? 'Revisar' : 'Normal',
        active: vehicle.brakes !== 'good',
      },
      {
        name: 'Estado de llantas',
        detail: vehicle.tires === 'good' ? 'Sin observaciones reportadas' : 'Requiere atención',
        status: vehicle.tires === 'critical' ? 'Crítico' : vehicle.tires === 'warning' ? 'Revisar' : 'Normal',
        active: vehicle.tires !== 'good',
      },
      {
        name: 'Condición del aceite',
        detail: vehicle.oil === 'good' ? 'Sin observaciones reportadas' : 'Requiere atención',
        status: vehicle.oil === 'critical' ? 'Crítico' : vehicle.oil === 'warning' ? 'Revisar' : 'Normal',
        active: vehicle.oil !== 'good',
      },
      {
        name: 'Códigos de falla',
        detail: vehicle.faultCodes || 'No se reportaron códigos',
        status: vehicle.faultCodes ? 'Revisar' : 'Normal',
        active: Boolean(vehicle.faultCodes),
      },
    ]

    const recommendations = []

    if (score >= 65) {
      recommendations.push('Priorizar una inspección técnica antes de asignar nuevos recorridos.')
    }

    if (Number(vehicle.kmSinceService) >= Number(vehicle.serviceInterval)) {
      recommendations.push('Programar el servicio preventivo: se alcanzó o superó el intervalo establecido.')
    }

    if (vehicle.brakes !== 'good') {
      recommendations.push('Solicitar inspección del sistema de frenos por personal técnico.')
    }

    if (vehicle.tires !== 'good') {
      recommendations.push('Revisar desgaste, presión y condición de las llantas.')
    }

    if (vehicle.oil !== 'good') {
      recommendations.push('Verificar nivel, condición y posible necesidad de cambio de aceite.')
    }

    if (vehicle.recentFailures > 0) {
      recommendations.push('Consultar el historial de fallas y confirmar que las reparaciones anteriores estén cerradas.')
    }

    if (vehicle.faultCodes) {
      recommendations.push(`Realizar diagnóstico técnico de los códigos reportados: ${vehicle.faultCodes}.`)
    }

    if (recommendations.length === 0) {
      recommendations.push('Mantener el calendario de mantenimiento preventivo y registrar las próximas inspecciones.')
    }

    const evaluation = {
      id: Date.now(),
      vehicleId: vehicle.id,
      economicNumber: vehicle.economicNumber,
      date: new Date().toLocaleString('es-MX'),
      score,
      level,
      recommendations,
    }

    onEvaluate(evaluation)
    setResult({ ...evaluation, factors })
  }

  return (
    <div className="evaluation-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">DIAGNÓSTICO DE UNIDADES</div>
          <h2>Evaluar riesgo</h2>
          <p>Analiza las condiciones registradas de cada unidad y consulta acciones recomendadas.</p>
        </div>
      </header>

      <section className="evaluation-selector">
        <div>
          <label htmlFor="vehicle-select">Seleccionar unidad</label>
          <select
            id="vehicle-select"
            value={selectedId}
            onChange={(event) => {
              setSelectedId(event.target.value)
              setResult(null)
            }}
          >
            {vehicles.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.economicNumber} — {item.brand} {item.model}
              </option>
            ))}
          </select>
        </div>
        <button className="primary-button" onClick={evaluateVehicle} disabled={!vehicle}>
          ◉ Evaluar unidad
        </button>
      </section>

      {vehicle && (
        <section className="evaluation-vehicle-card">
          <div>
            <span className="eyebrow">UNIDAD SELECCIONADA</span>
            <h3>{vehicle.economicNumber}</h3>
            <p>{vehicle.type} · {vehicle.brand} {vehicle.model} · {vehicle.year}</p>
          </div>
          <div className="vehicle-info">
            <span>Base</span>
            <strong>{vehicle.base}</strong>
          </div>
          <div className="vehicle-info">
            <span>Odómetro</span>
            <strong>{Number(vehicle.odometer).toLocaleString('es-MX')} km</strong>
          </div>
          <div className="vehicle-info">
            <span>Próximo servicio</span>
            <strong className={getNextService(vehicle) === 'Vencido' ? 'overdue' : ''}>
              {getNextService(vehicle)}
            </strong>
          </div>
        </section>
      )}

      {result ? (
        <>
          <section className="evaluation-result-grid">
            <article className="evaluation-score-card">
              <span className="eyebrow">ÍNDICE DE RIESGO ESTIMADO</span>
              <div className="score-display">
                <strong>{result.score}</strong>
                <span>/ 100</span>
              </div>
              <RiskBadge score={result.score} />
              <div className="score-track">
                <div
                  className={`meter-fill meter-${result.level.toLowerCase()}`}
                  style={{ width: `${result.score}%` }}
                />
              </div>
              <p>Resultado orientativo basado en los datos registrados de la unidad.</p>
            </article>

            <article className="factor-card">
              <div className="section-heading">
                <div>
                  <h3>Factores evaluados</h3>
                  <p>Condiciones consideradas en el diagnóstico</p>
                </div>
                <span className="factor-count">{result.factors.filter((factor) => factor.active).length} observaciones</span>
              </div>
              <div className="factor-list">
                {result.factors.map((factor) => (
                  <div className="factor-row" key={factor.name}>
                    <div className={`factor-status ${factor.active ? 'factor-warning' : 'factor-ok'}`}>
                      {factor.active ? '!' : '✓'}
                    </div>
                    <div className="factor-description">
                      <strong>{factor.name}</strong>
                      <span>{factor.detail}</span>
                    </div>
                    <span className={`factor-label ${factor.active ? 'label-warning' : 'label-ok'}`}>
                      {factor.status}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="recommendation-card">
            <div className="section-heading">
              <div>
                <span className="eyebrow">SIGUIENTES PASOS</span>
                <h3>Acciones recomendadas</h3>
                <p>Actividades sugeridas a partir de los datos capturados.</p>
              </div>
              <span className="recommendation-icon">↗</span>
            </div>
            <ol>
              {result.recommendations.map((recommendation, index) => (
                <li key={index}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {recommendation}
                </li>
              ))}
            </ol>
          </section>
          <p className="evaluation-disclaimer">
            Este diagnóstico es una estimación para el prototipo. No sustituye la inspección física,
            el diagnóstico del fabricante ni la valoración de personal técnico.
          </p>
        </>
      ) : (
        <section className="evaluation-empty">
          <div className="evaluation-empty-icon">⌁</div>
          <h3>Diagnóstico pendiente</h3>
          <p>Selecciona una unidad y presiona “Evaluar unidad” para consultar su diagnóstico.</p>
        </section>
      )}

      <section className="history-card">
        <div className="section-heading">
          <div>
            <h3>Historial de evaluaciones</h3>
            <p>Evaluaciones realizadas durante esta sesión.</p>
          </div>
          <span className="history-total">{evaluationHistory.length} registros</span>
        </div>
        {evaluationHistory.length > 0 ? (
          <div className="history-list">
            {evaluationHistory.map((item) => (
              <div className="history-row" key={item.id}>
                <strong>{item.economicNumber}</strong>
                <span>{item.date}</span>
                <RiskBadge score={item.score} />
                <strong>{item.score}/100</strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="history-empty">Todavía no hay evaluaciones registradas.</p>
        )}
      </section>
    </div>
  )
}



function Dashboard({ vehicles, evaluationHistory, onNavigate }) {
  const highRisk = vehicles.filter((vehicle) => vehicle.risk >= 65)
  const mediumRisk = vehicles.filter((vehicle) => vehicle.risk >= 40 && vehicle.risk < 65)
  const lowRisk = vehicles.filter((vehicle) => vehicle.risk < 40)
  const overdue = vehicles.filter((vehicle) => getNextService(vehicle) === 'Vencido')
  const nearService = vehicles.filter((vehicle) => {
    const remaining = Number(vehicle.serviceInterval) - Number(vehicle.kmSinceService)
    return remaining > 0 && remaining <= 2000
  })
  const attentionVehicles = [...vehicles]
    .sort((a, b) => b.risk - a.risk)
    .slice(0, 5)

  return (
    <div className="dashboard-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">VISTA GENERAL</div>
          <h2>Panel de control</h2>
          <p>Resumen del estado de la flota y de sus necesidades de mantenimiento.</p>
        </div>
        <button className="primary-button" onClick={() => onNavigate('Flota')}>
          Ver flota <span>→</span>
        </button>
      </header>

      <section className="summary-grid">
        <article className="summary-card">
          <div className="summary-icon blue">▣</div>
          <div><span>Unidades registradas</span><strong>{vehicles.length}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon red">!</div>
          <div><span>Riesgo alto</span><strong>{highRisk.length}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon amber">◷</div>
          <div><span>Servicios vencidos</span><strong>{overdue.length}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon green">✓</div>
          <div><span>Próximos a servicio</span><strong>{nearService.length}</strong></div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="fleet-card dashboard-risk-card">
          <div className="section-heading">
            <div>
              <h3>Distribución de riesgo</h3>
              <p>Clasificación actual de las unidades registradas.</p>
            </div>
            <button className="text-button" onClick={() => onNavigate('Evaluar riesgo')}>Evaluar unidades →</button>
          </div>
          <div className="risk-distribution">
            <div className="distribution-row">
              <div className="distribution-label"><RiskBadge score={80} /><strong>{highRisk.length}</strong></div>
              <div className="distribution-track"><div className="distribution-fill distribution-high" style={{ width: `${vehicles.length ? (highRisk.length / vehicles.length) * 100 : 0}%` }} /></div>
            </div>
            <div className="distribution-row">
              <div className="distribution-label"><RiskBadge score={50} /><strong>{mediumRisk.length}</strong></div>
              <div className="distribution-track"><div className="distribution-fill distribution-medium" style={{ width: `${vehicles.length ? (mediumRisk.length / vehicles.length) * 100 : 0}%` }} /></div>
            </div>
            <div className="distribution-row">
              <div className="distribution-label"><RiskBadge score={15} /><strong>{lowRisk.length}</strong></div>
              <div className="distribution-track"><div className="distribution-fill distribution-low" style={{ width: `${vehicles.length ? (lowRisk.length / vehicles.length) * 100 : 0}%` }} /></div>
            </div>
          </div>
        </article>

        <article className="fleet-card dashboard-maintenance-card">
          <div className="section-heading">
            <div>
              <h3>Atención de mantenimiento</h3>
              <p>Unidades que requieren seguimiento.</p>
            </div>
            <span className="dashboard-total">{overdue.length + nearService.length}</span>
          </div>
          {overdue.length || nearService.length ? (
            <div className="maintenance-summary">
              <div><span className="maintenance-indicator overdue-indicator" /><strong>{overdue.length}</strong><span>Servicios vencidos</span></div>
              <div><span className="maintenance-indicator soon-indicator" /><strong>{nearService.length}</strong><span>Próximos (hasta 2,000 km)</span></div>
              <button className="text-button" onClick={() => onNavigate('Plan preventivo')}>Consultar plan preventivo →</button>
            </div>
          ) : (
            <p className="history-empty">No hay servicios vencidos ni unidades dentro de los próximos 2,000 km según los datos registrados.</p>
          )}
        </article>
      </section>

      <section className="fleet-card dashboard-table-card">
        <div className="section-heading">
          <div>
            <h3>Unidades que requieren atención</h3>
            <p>Las cinco unidades con mayor índice de riesgo.</p>
          </div>
          <button className="text-button" onClick={() => onNavigate('Flota')}>Ver todas →</button>
        </div>
        <div className="table-wrapper">
          <table className="fleet-table">
            <thead><tr><th>Unidad</th><th>Tipo / modelo</th><th>Base</th><th>Próximo servicio</th><th>Riesgo</th><th>Índice</th></tr></thead>
            <tbody>
              {attentionVehicles.map((vehicle) => (
                <tr key={vehicle.id}>
                  <td className="unit-number">{vehicle.economicNumber}</td>
                  <td><strong className="vehicle-type">{vehicle.type}</strong><span className="vehicle-model">{vehicle.brand} {vehicle.model} · {vehicle.year}</span></td>
                  <td>{vehicle.base}</td>
                  <td className={getNextService(vehicle) === 'Vencido' ? 'overdue' : ''}>{getNextService(vehicle)}</td>
                  <td><RiskBadge score={vehicle.risk} /></td>
                  <td><div className="risk-meter"><div className="meter-track"><div className={`meter-fill meter-${getRiskLevel(vehicle.risk).toLowerCase()}`} style={{ width: `${vehicle.risk}%` }} /></div><strong>{vehicle.risk}</strong></div></td>
                </tr>
              ))}
              {vehicles.length === 0 && <tr><td colSpan="6" className="empty-state">Todavía no hay unidades registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="fleet-card dashboard-history-card">
        <div className="section-heading">
          <div><h3>Actividad reciente</h3><p>Últimas evaluaciones de riesgo realizadas en esta sesión.</p></div>
          <span className="history-total">{evaluationHistory.length} registros</span>
        </div>
        {evaluationHistory.length ? (
          <div className="history-list">
            {evaluationHistory.slice(0, 4).map((item) => (
              <div className="history-row" key={item.id}>
                <strong>{item.economicNumber}</strong><span>{item.date}</span><RiskBadge score={item.score} /><strong>{item.score}/100</strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="history-empty">Aún no hay actividad registrada. Cuando realices una evaluación de riesgo aparecerá aquí.</p>
        )}
      </section>

      <p className="evaluation-disclaimer">Información calculada con los datos de demostración y registros de esta sesión. Los servicios próximos se estiman con el kilometraje capturado; todavía no hay órdenes de trabajo ni calendario conectado.</p>
    </div>
  )
}


function PreventivePlan({ vehicles, onNavigate }) {
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [searchTerm, setSearchTerm] = useState('')

  const planRows = vehicles.map((vehicle) => {
    const remainingKm = Number(vehicle.serviceInterval) - Number(vehicle.kmSinceService)
    const nextService = getNextService(vehicle)
    const status = remainingKm <= 0 ? 'Vencido' : remainingKm <= 2000 ? 'Próximo' : 'En seguimiento'
    const priority = remainingKm <= 0 || vehicle.risk >= 65
      ? 'Alta'
      : remainingKm <= 2000 || vehicle.risk >= 40
        ? 'Media'
        : 'Baja'

    return { ...vehicle, remainingKm, nextService, status, priority }
  }).sort((a, b) => {
    const order = { Vencido: 0, Próximo: 1, 'En seguimiento': 2 }
    return order[a.status] - order[b.status] || b.risk - a.risk
  })

  const overdueCount = planRows.filter((item) => item.status === 'Vencido').length
  const upcomingCount = planRows.filter((item) => item.status === 'Próximo').length
  const highPriorityCount = planRows.filter((item) => item.priority === 'Alta').length

  const filteredRows = planRows.filter((item) => {
    const matchesStatus = statusFilter === 'Todos' || item.status === statusFilter
    const text = `${item.economicNumber} ${item.brand} ${item.model} ${item.base}`.toLowerCase()
    return matchesStatus && text.includes(searchTerm.toLowerCase())
  })

  return (
    <div className="preventive-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">PROGRAMACIÓN DE SERVICIOS</div>
          <h2>Plan preventivo</h2>
          <p>Seguimiento de mantenimiento por kilometraje, uso diario y condición de cada unidad.</p>
        </div>
        <button className="secondary-button" onClick={() => onNavigate('Flota')}>Ver flota</button>
      </header>

      <section className="summary-grid">
        <article className="summary-card">
          <div className="summary-icon blue">▤</div>
          <div><span>Unidades en el plan</span><strong>{vehicles.length}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon red">!</div>
          <div><span>Servicios vencidos</span><strong>{overdueCount}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon amber">◷</div>
          <div><span>Próximos (2,000 km)</span><strong>{upcomingCount}</strong></div>
        </article>
        <article className="summary-card">
          <div className="summary-icon green">⚑</div>
          <div><span>Prioridad alta</span><strong>{highPriorityCount}</strong></div>
        </article>
      </section>

      <section className="fleet-card preventive-card">
        <div className="section-heading">
          <div>
            <h3>Calendario de mantenimiento por unidad</h3>
            <p>La fecha estimada se calcula con los kilómetros restantes y el uso diario capturado.</p>
          </div>
        </div>

        <div className="toolbar preventive-toolbar">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Buscar unidad, modelo o base"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <div className="risk-filters" aria-label="Filtrar plan preventivo">
            {['Todos', 'Vencido', 'Próximo', 'En seguimiento'].map((status) => (
              <button
                key={status}
                className={statusFilter === status ? 'selected' : ''}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrapper">
          <table className="fleet-table">
            <thead>
              <tr>
                <th>Unidad</th>
                <th>Tipo / modelo</th>
                <th>Base</th>
                <th>Odómetro</th>
                <th>Próximo servicio</th>
                <th>Prioridad</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((vehicle) => (
                <tr key={vehicle.id}>
                  <td className="unit-number">{vehicle.economicNumber}</td>
                  <td>
                    <strong className="vehicle-type">{vehicle.type}</strong>
                    <span className="vehicle-model">{vehicle.brand} {vehicle.model} · {vehicle.year}</span>
                  </td>
                  <td>{vehicle.base}</td>
                  <td>{Number(vehicle.odometer).toLocaleString('es-MX')} km</td>
                  <td className={vehicle.status === 'Vencido' ? 'overdue' : ''}>
                    {vehicle.status === 'Vencido' ? 'Servicio vencido' : `${vehicle.remainingKm.toLocaleString('es-MX')} km restantes`}
                    <span className="vehicle-model">Estimado: {vehicle.nextService}</span>
                  </td>
                  <td><span className={`plan-priority priority-${vehicle.priority.toLowerCase()}`}>{vehicle.priority}</span></td>
                  <td><span className={`plan-status status-${vehicle.status === 'Vencido' ? 'overdue' : vehicle.status === 'Próximo' ? 'soon' : 'tracking'}`}>{vehicle.status}</span></td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr><td colSpan="7" className="empty-state">No hay unidades que coincidan con la búsqueda o el filtro.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          Mostrando {filteredRows.length} de {vehicles.length} unidades
          <span>Plan calculado con los datos registrados en Flota</span>
        </div>
      </section>

      <section className="fleet-card preventive-guidance">
        <div className="section-heading">
          <div>
            <h3>Unidades que requieren atención</h3>
            <p>Prioriza los servicios vencidos y las unidades con mayor índice de riesgo.</p>
          </div>
          <button className="text-button" onClick={() => onNavigate('Evaluar riesgo')}>Evaluar riesgo →</button>
        </div>
        {planRows.filter((item) => item.priority === 'Alta').length > 0 ? (
          <div className="preventive-alert-list">
            {planRows.filter((item) => item.priority === 'Alta').slice(0, 5).map((vehicle) => (
              <div className="preventive-alert-row" key={vehicle.id}>
                <div>
                  <strong>{vehicle.economicNumber}</strong>
                  <span>{vehicle.brand} {vehicle.model} · {vehicle.status === 'Vencido' ? 'Servicio vencido' : `Riesgo ${vehicle.risk}/100`}</span>
                </div>
                <RiskBadge score={vehicle.risk} />
              </div>
            ))}
          </div>
        ) : (
          <p className="history-empty">No hay unidades con prioridad alta según la información disponible.</p>
        )}
      </section>
      <p className="evaluation-disclaimer">Este plan es una estimación basada en el kilometraje y uso diario registrados. No representa citas confirmadas ni sustituye la inspección del personal de mantenimiento.</p>
    </div>
  )
}


function WorkOrders({ vehicles, orders, setOrders }) {
  const [showForm, setShowForm] = useState(false)
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [form, setForm] = useState({ vehicleId: vehicles[0] ? String(vehicles[0].id) : '', title: '', description: '', priority: 'Media', assignedTo: '', scheduledDate: '' })
  const [error, setError] = useState('')

  const filteredOrders = orders.filter((order) => {
    const vehicle = vehicles.find((item) => item.id === order.vehicleId)
    const matchesStatus = statusFilter === 'Todos' || order.status === statusFilter
    const haystack = `${order.folio} ${vehicle?.economicNumber || ''} ${order.title} ${order.assignedTo}`.toLowerCase()
    return matchesStatus && haystack.includes(searchTerm.toLowerCase())
  })

  function createOrder(event) {
    event.preventDefault()
    if (!form.vehicleId || !form.title.trim() || !form.assignedTo.trim() || !form.scheduledDate) {
      setError('Completa los campos obligatorios para registrar la orden.')
      return
    }
    const vehicle = vehicles.find((item) => String(item.id) === form.vehicleId)
    const nextOrder = {
      id: Date.now(),
      folio: `OT-${String(orders.length + 1).padStart(4, '0')}`,
      vehicleId: vehicle.id,
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      assignedTo: form.assignedTo.trim(),
      scheduledDate: form.scheduledDate,
      status: 'Pendiente',
      createdAt: new Date().toLocaleDateString('es-MX'),
    }
    setOrders((current) => [nextOrder, ...current])
    setForm({ vehicleId: String(vehicles[0]?.id || ''), title: '', description: '', priority: 'Media', assignedTo: '', scheduledDate: '' })
    setError('')
    setShowForm(false)
  }

  function changeStatus(id, status) {
    setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order))
  }

  const pendingCount = orders.filter((order) => order.status === 'Pendiente').length
  const progressCount = orders.filter((order) => order.status === 'En proceso').length
  const completedCount = orders.filter((order) => order.status === 'Completada').length

  return (
    <div className="workorders-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">CONTROL DE MANTENIMIENTO</div>
          <h2>Órdenes de trabajo</h2>
          <p>Registra actividades de mantenimiento y da seguimiento a su ejecución.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm((value) => !value)} disabled={!vehicles.length}>
          ＋ Nueva orden
        </button>
      </header>

      <section className="summary-grid">
        <article className="summary-card"><div className="summary-icon blue">▤</div><div><span>Total de órdenes</span><strong>{orders.length}</strong></div></article>
        <article className="summary-card"><div className="summary-icon amber">◷</div><div><span>Pendientes</span><strong>{pendingCount}</strong></div></article>
        <article className="summary-card"><div className="summary-icon blue">⚙</div><div><span>En proceso</span><strong>{progressCount}</strong></div></article>
        <article className="summary-card"><div className="summary-icon green">✓</div><div><span>Completadas</span><strong>{completedCount}</strong></div></article>
      </section>

      {showForm && (
        <section className="fleet-card workorder-form-card">
          <div className="section-heading"><div><h3>Registrar nueva orden</h3><p>Captura la unidad, actividad y responsable del trabajo.</p></div></div>
          <form className="workorder-form" onSubmit={createOrder}>
            <label>Unidad *
              <select value={form.vehicleId} onChange={(event) => setForm((current) => ({ ...current, vehicleId: event.target.value }))} required>
                {vehicles.map((vehicle) => <option key={vehicle.id} value={String(vehicle.id)}>{vehicle.economicNumber} — {vehicle.brand} {vehicle.model}</option>)}
              </select>
            </label>
            <label>Actividad / trabajo *
              <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Ej. Servicio de frenos" required />
            </label>
            <label>Responsable / técnico *
              <input value={form.assignedTo} onChange={(event) => setForm((current) => ({ ...current, assignedTo: event.target.value }))} placeholder="Nombre del responsable" required />
            </label>
            <label>Fecha programada *
              <input type="date" value={form.scheduledDate} onChange={(event) => setForm((current) => ({ ...current, scheduledDate: event.target.value }))} required />
            </label>
            <label>Prioridad
              <select value={form.priority} onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value }))}>
                <option>Alta</option><option>Media</option><option>Baja</option>
              </select>
            </label>
            <label className="workorder-description">Descripción
              <textarea rows="3" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Detalles, piezas o revisión requerida (opcional)" />
            </label>
            {error && <p className="field-error workorder-error">{error}</p>}
            <div className="workorder-form-actions">
              <button type="button" className="secondary-button" onClick={() => { setShowForm(false); setError('') }}>Cancelar</button>
              <button type="submit" className="primary-button">Guardar orden</button>
            </div>
          </form>
        </section>
      )}

      <section className="fleet-card workorders-list-card">
        <div className="toolbar workorders-toolbar">
          <div className="search-box"><span>⌕</span><input type="search" placeholder="Buscar folio, unidad o actividad" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} /></div>
          <div className="risk-filters" aria-label="Filtrar órdenes">
            {['Todos', 'Pendiente', 'En proceso', 'Completada'].map((status) => <button key={status} className={statusFilter === status ? 'selected' : ''} onClick={() => setStatusFilter(status)}>{status}</button>)}
          </div>
        </div>
        <div className="table-wrapper">
          <table className="fleet-table">
            <thead><tr><th>Folio</th><th>Unidad</th><th>Actividad</th><th>Responsable</th><th>Fecha</th><th>Prioridad</th><th>Estado</th><th>Actualizar</th></tr></thead>
            <tbody>
              {filteredOrders.map((order) => {
                const vehicle = vehicles.find((item) => item.id === order.vehicleId)
                return <tr key={order.id}>
                  <td className="unit-number">{order.folio}</td>
                  <td>{vehicle?.economicNumber || 'Unidad no disponible'}</td>
                  <td><strong className="vehicle-type">{order.title}</strong>{order.description && <span className="vehicle-model">{order.description}</span>}</td>
                  <td>{order.assignedTo}</td>
                  <td>{new Date(`${order.scheduledDate}T00:00:00`).toLocaleDateString('es-MX')}</td>
                  <td><span className={`plan-priority priority-${order.priority.toLowerCase()}`}>{order.priority}</span></td>
                  <td><span className={`workorder-status workorder-${order.status.toLowerCase().replace(' ', '-')}`}>{order.status}</span></td>
                  <td><select aria-label={`Estado de ${order.folio}`} value={order.status} onChange={(event) => changeStatus(order.id, event.target.value)}><option>Pendiente</option><option>En proceso</option><option>Completada</option></select></td>
                </tr>
              })}
              {filteredOrders.length === 0 && <tr><td colSpan="8" className="empty-state">{orders.length ? 'No hay órdenes que coincidan con la búsqueda o el filtro.' : 'Todavía no hay órdenes de trabajo. Selecciona “Nueva orden” para registrar la primera.'}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="table-footer">Mostrando {filteredOrders.length} de {orders.length} órdenes<span>Registros de demostración de esta sesión</span></div>
      </section>
      <p className="evaluation-disclaimer">Las órdenes se guardan temporalmente en el estado de la aplicación. Al recargar la página se reiniciarán; todavía no están conectadas a una base de datos.</p>
    </div>
  )
}


function App() {
  const [vehicles, setVehicles] = useState(initialVehicles)
  const [activePage, setActivePage] = useState('Flota')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('Todos los tipos')
  const [riskFilter, setRiskFilter] = useState('Todos')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [registeredVehicle, setRegisteredVehicle] = useState(null)

  const [evaluationHistory, setEvaluationHistory] = useState([])
  const [workOrders, setWorkOrders] = useState([])

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const searchText = `${vehicle.economicNumber} ${vehicle.brand} ${vehicle.model} ${vehicle.type}`.toLowerCase()
      const matchesSearch = searchText.includes(search.toLowerCase())
      const matchesType = typeFilter === 'Todos los tipos' || vehicle.type === typeFilter
      const matchesRisk = riskFilter === 'Todos' || getRiskLevel(vehicle.risk) === riskFilter

      return matchesSearch && matchesType && matchesRisk
    })
  }, [vehicles, search, typeFilter, riskFilter])

  const highRiskCount = vehicles.filter((vehicle) => vehicle.risk >= 65).length
  const mediumRiskCount = vehicles.filter((vehicle) => vehicle.risk >= 40 && vehicle.risk < 65).length
  const upcomingCount = vehicles.filter((vehicle) => getNextService(vehicle) === 'Vencido').length

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function closeModal() {
    setShowModal(false)
    setForm(emptyForm)
    setErrors({})
    setRegisteredVehicle(null)
  }

  function handleSubmit(event) {
    event.preventDefault()

    const newErrors = {}
    const economicNumber = form.economicNumber.trim().toUpperCase()
    const currentYear = new Date().getFullYear()

    if (vehicles.some((vehicle) => vehicle.economicNumber.toUpperCase() === economicNumber)) {
      newErrors.economicNumber = 'Este número económico ya está registrado.'
    }

    if (Number(form.year) < 1990 || Number(form.year) > currentYear + 1) {
      newErrors.year = `Ingresa un año entre 1990 y ${currentYear + 1}.`
    }

    if (Number(form.kmSinceService) > Number(form.odometer)) {
      newErrors.kmSinceService = 'No puede superar el kilometraje del odómetro.'
    }

    if (Number(form.serviceInterval) <= 0) {
      newErrors.serviceInterval = 'El intervalo debe ser mayor a cero.'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const newVehicle = {
      ...form,
      id: Date.now(),
      economicNumber,
      year: Number(form.year),
      odometer: Number(form.odometer),
      kmSinceService: Number(form.kmSinceService),
      serviceInterval: Number(form.serviceInterval),
      dailyUse: Number(form.dailyUse),
      recentFailures: Number(form.recentFailures),
      risk: 0,
    }

    newVehicle.risk = calculateRisk(newVehicle)
    setVehicles((current) => [newVehicle, ...current])
    setRegisteredVehicle(newVehicle)
    setSearch('')
    setTypeFilter('Todos los tipos')
    setRiskFilter('Todos')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div>
            <h1>TRAXION</h1>
            <p>Mantenimiento de flota</p>
          </div>
        </div>

        <nav className="side-nav" aria-label="Navegación principal">
          {navigation.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${activePage === item.label ? 'active' : ''}`}
              onClick={() => setActivePage(item.label)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === 'Flota' && (
                <span className="nav-count">{vehicles.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-indicator" />
          <div>
            <strong>Sistema operativo</strong>
            <span>Datos de demostración</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        {activePage === 'Panel' ? (
          <Dashboard
            vehicles={vehicles}
            evaluationHistory={evaluationHistory}
            onNavigate={setActivePage}
          />
        ) : activePage === 'Plan preventivo' ? (
          <PreventivePlan vehicles={vehicles} onNavigate={setActivePage} />
        ) : activePage === 'Órdenes de trabajo' ? (
          <WorkOrders vehicles={vehicles} orders={workOrders} setOrders={setWorkOrders} />
        ) : activePage === 'Flota' ? (
          <>
            <header className="page-header">
              <div>
                <div className="eyebrow">GESTIÓN DE UNIDADES</div>
                <h2>Flota</h2>
                <p>Selecciona una unidad para consultar su diagnóstico y acciones recomendadas.</p>
              </div>
              <button className="primary-button" onClick={() => setShowModal(true)}>
                <span>＋</span> Alta de unidad
              </button>
            </header>

            <section className="summary-grid">
              <article className="summary-card">
                <div className="summary-icon blue">▣</div>
                <div>
                  <span>Unidades registradas</span>
                  <strong>{vehicles.length}</strong>
                </div>
              </article>
              <article className="summary-card">
                <div className="summary-icon red">!</div>
                <div>
                  <span>Riesgo alto</span>
                  <strong>{highRiskCount}</strong>
                </div>
              </article>
              <article className="summary-card">
                <div className="summary-icon amber">◷</div>
                <div>
                  <span>Riesgo medio</span>
                  <strong>{mediumRiskCount}</strong>
                </div>
              </article>
              <article className="summary-card">
                <div className="summary-icon green">✓</div>
                <div>
                  <span>Servicio vencido</span>
                  <strong>{upcomingCount}</strong>
                </div>
              </article>
            </section>

            <section className="fleet-card">
              <div className="toolbar">
                <div className="filters">
                  <div className="search-box">
                    <span>⌕</span>
                    <input
                      type="search"
                      placeholder="Buscar unidad, modelo o marca"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                  </div>
                  <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                    <option>Todos los tipos</option>
                    <option>Tractocamión</option>
                    <option>Autobús</option>
                    <option>Van</option>
                  </select>
                </div>

                <div className="risk-filters" aria-label="Filtrar por riesgo">
                  {['Todos', 'Alto', 'Medio', 'Bajo'].map((risk) => (
                    <button
                      key={risk}
                      className={riskFilter === risk ? 'selected' : ''}
                      onClick={() => setRiskFilter(risk)}
                    >
                      {risk}
                    </button>
                  ))}
                </div>
              </div>

              <div className="table-wrapper">
                <table className="fleet-table">
                  <thead>
                    <tr>
                      <th>Unidad</th>
                      <th>Tipo / modelo</th>
                      <th>Base</th>
                      <th>Próx. servicio</th>
                      <th>Riesgo</th>
                      <th>Índice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVehicles.map((vehicle) => (
                      <tr key={vehicle.id}>
                        <td className="unit-number">{vehicle.economicNumber}</td>
                        <td>
                          <strong className="vehicle-type">{vehicle.type}</strong>
                          <span className="vehicle-model">{vehicle.brand} {vehicle.model} · {vehicle.year}</span>
                        </td>
                        <td>{vehicle.base}</td>
                        <td className={getNextService(vehicle) === 'Vencido' ? 'overdue' : ''}>
                          {getNextService(vehicle)}
                        </td>
                        <td><RiskBadge score={vehicle.risk} /></td>
                        <td>
                          <div className="risk-meter">
                            <div className="meter-track">
                              <div
                                className={`meter-fill meter-${getRiskLevel(vehicle.risk).toLowerCase()}`}
                                style={{ width: `${vehicle.risk}%` }}
                              />
                            </div>
                            <strong>{vehicle.risk}</strong>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredVehicles.length === 0 && (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          No se encontraron unidades con esos filtros.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                Mostrando {filteredVehicles.length} de {vehicles.length} unidades
                <span>Última actualización: datos de demostración</span>
              </div>
            </section>
          </>
        ) : activePage === 'Evaluar riesgo' ? (
          <RiskEvaluation
            vehicles={vehicles}
            evaluationHistory={evaluationHistory}
            onEvaluate={(evaluation) => {
              setEvaluationHistory((current) => [evaluation, ...current])
              setVehicles((current) =>
                current.map((vehicle) =>
                  vehicle.id === evaluation.vehicleId
                    ? { ...vehicle, risk: evaluation.score }
                    : vehicle
                )
              )
            }}
          />
        ) : (
          <section className="coming-soon">
            <div className="coming-icon">⚙</div>
            <span className="eyebrow">MÓDULO TRAXION</span>
            <h2>{activePage}</h2>
            <p>Este módulo se integrará en la siguiente etapa del proyecto.</p>
            <button className="secondary-button" onClick={() => setActivePage('Flota')}>
              Volver a Flota
            </button>
          </section>
        )}

        
      </main>

      {showModal && (
        <div className="modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}>
          <section className="vehicle-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <header className="modal-header">
              <div>
                <span className="eyebrow">REGISTRO DE FLOTA</span>
                <h2 id="modal-title">{registeredVehicle ? 'Unidad registrada' : 'Alta de unidad'}</h2>
                <p>{registeredVehicle ? 'El vehículo se agregó correctamente a la flota.' : 'Completa la información para registrar un nuevo vehículo.'}</p>
              </div>
              <button className="close-button" onClick={closeModal} aria-label="Cerrar">×</button>
            </header>

            {registeredVehicle ? (
              <div className="success-panel">
                <div className="success-icon">✓</div>
                <h3>{registeredVehicle.economicNumber}</h3>
                <p>{registeredVehicle.brand} {registeredVehicle.model} · {registeredVehicle.year}</p>
                <div className="result-risk">
                  <span>Índice de riesgo inicial</span>
                  <strong>{registeredVehicle.risk}/100</strong>
                  <RiskBadge score={registeredVehicle.risk} />
                </div>
                <div className="recommendations">
                  <strong>Recomendaciones iniciales</strong>
                  <ul>
                    {registeredVehicle.risk >= 65 && <li>Programar una inspección prioritaria antes de asignar nuevos recorridos.</li>}
                    {registeredVehicle.kmSinceService >= registeredVehicle.serviceInterval && <li>Agendar servicio preventivo: se superó el intervalo indicado.</li>}
                    {registeredVehicle.brakes !== 'good' && <li>Revisar el sistema de frenos.</li>}
                    {registeredVehicle.tires !== 'good' && <li>Inspeccionar el estado de las llantas.</li>}
                    {registeredVehicle.oil !== 'good' && <li>Verificar nivel y condición del aceite.</li>}
                    {registeredVehicle.faultCodes && <li>Diagnosticar los códigos de falla reportados.</li>}
                    {registeredVehicle.risk < 65 && registeredVehicle.brakes === 'good' && registeredVehicle.tires === 'good' && registeredVehicle.oil === 'good' && !registeredVehicle.faultCodes && <li>Mantener el seguimiento preventivo de acuerdo con el intervalo de servicio.</li>}
                  </ul>
                </div>
                <button className="primary-button full-button" onClick={closeModal}>Aceptar</button>
              </div>
            ) : (
              <form className="vehicle-form" onSubmit={handleSubmit}>
                <div className="form-section">
                  <div className="form-section-title">
                    <span className="section-number">01</span>
                    <div><h3>Identificación</h3><p>Datos generales de la unidad</p></div>
                  </div>
                  <div className="form-grid">
                    <label>
                      Número económico *
                      <input name="economicNumber" value={form.economicNumber} onChange={updateField} placeholder="Ej. T-1080" required />
                      {errors.economicNumber && <small className="field-error">{errors.economicNumber}</small>}
                    </label>
                    <label>
                      Tipo de unidad *
                      <select name="type" value={form.type} onChange={updateField}>
                        <option>Tractocamión</option><option>Autobús</option><option>Van</option><option>Camioneta</option><option>Camión</option>
                      </select>
                    </label>
                    <label>
                      Marca *
                      <input name="brand" value={form.brand} onChange={updateField} placeholder="Ej. Kenworth" required />
                    </label>
                    <label>
                      Modelo *
                      <input name="model" value={form.model} onChange={updateField} placeholder="Ej. T680" required />
                    </label>
                    <label>
                      Año *
                      <input type="number" name="year" value={form.year} onChange={updateField} min="1990" max={new Date().getFullYear() + 1} placeholder="Ej. 2022" required />
                      {errors.year && <small className="field-error">{errors.year}</small>}
                    </label>
                    <label>
                      Base *
                      <input name="base" value={form.base} onChange={updateField} placeholder="Ej. Querétaro" required />
                    </label>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-section-title">
                    <span className="section-number">02</span>
                    <div><h3>Operación y servicio</h3><p>Información de uso y mantenimiento</p></div>
                  </div>
                  <div className="form-grid">
                    <label>
                      Odómetro actual (km) *
                      <input type="number" name="odometer" value={form.odometer} onChange={updateField} min="0" placeholder="Ej. 125000" required />
                    </label>
                    <label>
                      Km desde último servicio *
                      <input type="number" name="kmSinceService" value={form.kmSinceService} onChange={updateField} min="0" placeholder="Ej. 8000" required />
                      {errors.kmSinceService && <small className="field-error">{errors.kmSinceService}</small>}
                    </label>
                    <label>
                      Intervalo de servicio (km) *
                      <input type="number" name="serviceInterval" value={form.serviceInterval} onChange={updateField} min="1" placeholder="Ej. 12000" required />
                      {errors.serviceInterval && <small className="field-error">{errors.serviceInterval}</small>}
                    </label>
                    <label>
                      Uso diario aproximado (km) *
                      <input type="number" name="dailyUse" value={form.dailyUse} onChange={updateField} min="1" placeholder="Ej. 350" required />
                    </label>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-section-title">
                    <span className="section-number">03</span>
                    <div><h3>Condición inicial</h3><p>Estado reportado de los componentes</p></div>
                  </div>
                  <div className="form-grid">
                    <label>
                      Códigos de falla
                      <input name="faultCodes" value={form.faultCodes} onChange={updateField} placeholder="Ej. P0420 (opcional)" />
                    </label>
                    <label>
                      Fallas recientes
                      <input type="number" name="recentFailures" value={form.recentFailures} onChange={updateField} min="0" required />
                    </label>
                    <label>
                      Estado de frenos
                      <select name="brakes" value={form.brakes} onChange={updateField}>
                        <option value="good">Bueno</option><option value="warning">Requiere revisión</option><option value="critical">Crítico</option>
                      </select>
                    </label>
                    <label>
                      Estado de llantas
                      <select name="tires" value={form.tires} onChange={updateField}>
                        <option value="good">Bueno</option><option value="warning">Requiere revisión</option><option value="critical">Crítico</option>
                      </select>
                    </label>
                    <label>
                      Estado del aceite
                      <select name="oil" value={form.oil} onChange={updateField}>
                        <option value="good">Bueno</option><option value="warning">Requiere revisión</option><option value="critical">Crítico</option>
                      </select>
                    </label>
                  </div>
                </div>

                <div className="form-note">
                  <span>ⓘ</span>
                  El índice de riesgo se estimará con los datos capturados. Se podrá ajustar cuando integremos el modelo de evaluación.
                </div>
                <div className="modal-actions">
                  <button type="button" className="secondary-button" onClick={closeModal}>Cancelar</button>
                  <button type="submit" className="primary-button">Registrar unidad <span>→</span></button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default App
