# Sistema TRAXION – Gestión de Mantenimiento de Flota

## 1. Problema

La administración del mantenimiento de una flota de vehículos requiere llevar un control de las unidades, identificar posibles riesgos y organizar los servicios preventivos y las órdenes de trabajo.

Cuando esta información no está centralizada, puede ser difícil identificar qué vehículos necesitan atención, dar seguimiento a los mantenimientos y organizar las actividades pendientes.

Por esta razón, se desarrolló **Sistema TRAXION**, una aplicación web que permite visualizar y organizar la información relacionada con el mantenimiento de una flota.

## 2. ¿Para quién es?

Está dirigido a empresas de transporte, responsables de mantenimiento, supervisores de flota y personal encargado de administrar vehículos y programar servicios.

También puede servir como una herramienta de apoyo para llevar un mejor seguimiento de las unidades y sus necesidades de mantenimiento.

## 3. ¿Cómo funciona?

El sistema cuenta con diferentes módulos:

- **Panel:** muestra un resumen de la flota, vehículos con mayor riesgo y mantenimientos que requieren atención.
- **Flota:** permite consultar, filtrar y registrar vehículos.
- **Evaluar riesgo:** permite analizar las condiciones de las unidades mediante criterios de evaluación y obtener un nivel de riesgo.
- **Plan preventivo:** organiza los servicios de mantenimiento de acuerdo con el kilometraje y los intervalos de servicio.
- **Órdenes de trabajo:** permite registrar actividades de mantenimiento, asignar responsables, establecer fechas y actualizar el estado de cada orden.

La aplicación fue desarrollada utilizando React y Vite, con JavaScript y CSS para la estructura, funcionamiento y diseño de la interfaz.

## 4. ¿Cómo probarla?

1. Acceder a la página publicada en GitHub Pages:

   https://pascual12eli2002-ops.github.io/sistema_mantenimiento_flota_Traxion/

2. Entrar a los diferentes módulos desde el menú lateral.
3. Consultar los vehículos registrados en el apartado Flota.
4. Registrar un vehículo de prueba.
5. Realizar una evaluación de riesgo.
6. Consultar el plan preventivo.
7. Crear una orden de trabajo, asignar un responsable y cambiar su estado entre Pendiente, En proceso y Completada.

Para ejecutar el proyecto localmente:

```bash
git clone https://github.com/pascual12eli2002-ops/sistema_mantenimiento_flota_Traxion.git

cd sistema_mantenimiento_flota_Traxion/sistema_Traxion

npm install

npm run dev
```

## 5. Impacto esperado

Se espera que Sistema TRAXION facilite la organización de la información de una flota, ayude a identificar vehículos que necesitan mantenimiento y permita dar seguimiento a las actividades programadas.

Con esto se busca mejorar el control de las unidades, reducir el riesgo de olvidar servicios preventivos y apoyar la toma de decisiones relacionadas con el mantenimiento.

## 6. Limitaciones

- **Conexión a base de datos:** la conexión con una base de datos todavía está pendiente. Actualmente, la aplicación no cuenta con almacenamiento centralizado en un servidor.
- **Datos ficticios:** los vehículos y registros incluidos son datos de demostración y no representan información real de una empresa.
- **Almacenamiento local:** las órdenes de trabajo se guardan temporalmente en el almacenamiento local del navegador. Por ello, no se comparten entre dispositivos o navegadores y pueden perderse si se limpia el almacenamiento.
- **Evaluación de riesgos:** los resultados se calculan con criterios de demostración y no sustituyen una inspección mecánica profesional.
- **Uso del sistema:** es un prototipo funcional y todavía requiere mejoras antes de utilizarse en un entorno empresarial real.

---

**Proyecto académico – Sistema TRAXION**

Desarrollado como una aplicación web para apoyar la gestión y el seguimiento del mantenimiento de flotas.
