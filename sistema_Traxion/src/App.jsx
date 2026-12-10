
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
        {activePage === 'Flota' ? (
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
