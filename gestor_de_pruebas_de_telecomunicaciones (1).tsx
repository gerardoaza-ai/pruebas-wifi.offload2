import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Download, 
  Trash2, 
  Copy, 
  Search, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  FileSpreadsheet, 
  Layers, 
  Wifi, 
  Database,
  HelpCircle
} from 'lucide-react';

// Datos iniciales de ejemplo realistas
const INITIAL_DATA = [
  {
    id: '1',
    sitio: 'Laboratorio Central - Mock 1',
    numero: '+54 11 9876-5432',
    modalidad: 'Pospago',
    conSaldo: 'Sí',
    estatusLinea: 'Activa',
    aprovisionamiento: 'Exitoso',
    pruebaConexion: 'Exitosa',
    conexionAutomatica: 'Sí',
    perfilDescargado: 'Sí',
    resultado: 'Exitoso',
    plan: 'Datos Ilimitados',
    observacion: 'Prueba inicial en laboratorio completada con éxito.'
  },
  {
    id: '2',
    sitio: 'Nodo Antena Norte - Sector B',
    numero: '+54 11 1234-5678',
    modalidad: 'Prepago',
    conSaldo: 'No',
    estatusLinea: 'Suspendida por falta de saldo/pago',
    aprovisionamiento: 'Exitoso',
    pruebaConexion: 'Pendiente',
    conexionAutomatica: 'No',
    perfilDescargado: 'Sí',
    resultado: 'En Progreso',
    plan: 'Mega Plus',
    observacion: 'Esperando recarga de saldo para verificar conexión de datos.'
  },
  {
    id: '3',
    sitio: 'Sitio Pruebas Terrestres Oeste',
    numero: '+54 11 5555-0199',
    modalidad: 'Prepago',
    conSaldo: 'Sí',
    estatusLinea: 'Suspendida voluntaria',
    aprovisionamiento: 'Fallido',
    pruebaConexion: 'Fallida',
    conexionAutomatica: 'No',
    perfilDescargado: 'No',
    resultado: 'Fallido',
    plan: 'Otros',
    observacion: 'Fallo de aprovisionamiento. Perfil eSIM rechazado por la red.'
  }
];

export default function App() {
  const [rows, setRows] = useState(INITIAL_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalidad, setFilterModalidad] = useState('Todos');
  const [filterResultado, setFilterResultado] = useState('Todos');
  
  // Estado para notificaciones Toast personalizadas (sin usar alert)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const options = {
    modalidad: ['Prepago', 'Pospago'],
    conSaldo: ['Sí', 'No'],
    estatusLinea: ['Activa', 'Suspendida por falta de saldo/pago', 'Suspendida voluntaria'],
    aprovisionamiento: ['Exitoso', 'Fallido', 'Pendiente'],
    pruebaConexion: ['Exitosa', 'Fallida', 'Pendiente', 'No realizada'],
    conexionAutomatica: ['Sí', 'No'],
    perfilDescargado: ['Sí', 'No'],
    resultado: ['Exitoso', 'Fallido', 'En Progreso'],
    plan: ['Datos Ilimitados', 'Mega Plus', 'Otros']
  };

  // Agregar una nueva fila vacía lista para editar
  const handleAddRow = () => {
    const newRow = {
      id: Date.now().toString(),
      sitio: `Nuevo Sitio de Pruebas ${rows.length + 1}`,
      numero: '',
      modalidad: 'Prepago',
      conSaldo: 'No',
      estatusLinea: 'Activa',
      aprovisionamiento: 'Pendiente',
      pruebaConexion: 'Pendiente',
      conexionAutomatica: 'No',
      perfilDescargado: 'No',
      resultado: 'En Progreso',
      plan: 'Datos Ilimitados',
      observacion: ''
    };
    setRows([newRow, ...rows]);
    showToast('Nueva fila de prueba agregada', 'success');
  };

  // Duplicar una fila existente (muy útil en entornos de QA)
  const handleDuplicateRow = (row) => {
    const duplicatedRow = {
      ...row,
      id: Date.now().toString(),
      sitio: `${row.sitio} (Copia)`,
      numero: row.numero ? `${row.numero} - Copia` : ''
    };
    setRows([duplicatedRow, ...rows]);
    showToast('Prueba duplicada correctamente', 'success');
  };

  // Eliminar una fila
  const handleDeleteRow = (id) => {
    setRows(rows.filter(row => row.id !== id));
    showToast('Registro de prueba eliminado', 'info');
  };

  // Manejar el cambio de valores directamente en las celdas o dropdowns
  const handleCellChange = (id, field, value) => {
    setRows(rows.map(row => {
      if (row.id === id) {
        const updatedRow = { ...row, [field]: value };
        
        // Regla inteligente de asistencia: Si aprovisionamiento y conexión son exitosos, sugerir resultado Exitoso
        if (field === 'aprovisionamiento' || field === 'pruebaConexion' || field === 'perfilDescargado') {
          const isApprovOk = field === 'aprovisionamiento' ? value === 'Exitoso' : row.aprovisionamiento === 'Exitoso';
          const isConnOk = field === 'pruebaConexion' ? value === 'Exitosa' : row.pruebaConexion === 'Exitosa';
          const isProfileOk = field === 'perfilDescargado' ? value === 'Sí' : row.perfilDescargado === 'Sí';
          
          if (isApprovOk && isConnOk && isProfileOk) {
            updatedRow.resultado = 'Exitoso';
          } else if (value === 'Fallido' || value === 'Fallida' || (field === 'perfilDescargado' && value === 'No')) {
            updatedRow.resultado = 'Fallido';
          }
        }
        
        return updatedRow;
      }
      return row;
    }));
  };

  // Resetear la tabla al estado inicial
  const handleReset = () => {
    setRows(INITIAL_DATA);
    setSearchQuery('');
    setFilterModalidad('Todos');
    setFilterResultado('Todos');
    showToast('Tabla restablecida a los valores iniciales', 'info');
  };

  // Filtrado y búsqueda de datos
  const filteredRows = useMemo(() => {
    return rows.filter(row => {
      const matchSearch = 
        row.sitio.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.numero.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchModalidad = filterModalidad === 'Todos' || row.modalidad === filterModalidad;
      const matchResultado = filterResultado === 'Todos' || row.resultado === filterResultado;

      return matchSearch && matchModalidad && matchResultado;
    });
  }, [rows, searchQuery, filterModalidad, filterResultado]);

  // Cálculos estadísticos para el Dashboard superior
  const stats = useMemo(() => {
    const total = rows.length;
    const exitosas = rows.filter(r => r.resultado === 'Exitoso').length;
    const conPerfil = rows.filter(r => r.perfilDescargado === 'Sí').length;
    const autoConn = rows.filter(r => r.conexionAutomatica === 'Sí').length;
    
    return {
      total,
      porcentajeExito: total > 0 ? Math.round((exitosas / total) * 100) : 0,
      perfilesDescargados: conPerfil,
      conexionAutomaticaOk: autoConn
    };
  }, [rows]);

  // Función para exportar la tabla a un archivo CSV compatible con Excel
  const handleExportCSV = () => {
    if (rows.length === 0) {
      showToast('No hay datos para exportar', 'error');
      return;
    }

    // Cabeceras en español
    const headers = [
      'Sitio de pruebas',
      'Numero utilizado',
      'Plan contratado',
      'Modalidad (Prepago / Pospago)',
      'Con saldo (Si / No)',
      'Estatus de la linea',
      'Aprovisionamiento',
      'Prueba de Conexion',
      'Conexion automatica?',
      'Perfil descargado?',
      'Resultado de la prueba',
      'Observaciones'
    ];

    const csvContent = [
      headers.join(';'), // Usamos punto y coma para compatibilidad directa con Excel en regiones hispanas
      ...rows.map(row => [
        `"${row.sitio.replace(/"/g, '""')}"`,
        `"${row.numero.replace(/"/g, '""')}"`,
        `"${row.plan}"`,
        `"${row.modalidad}"`,
        `"${row.conSaldo}"`,
        `"${row.estatusLinea}"`,
        `"${row.aprovisionamiento}"`,
        `"${row.pruebaConexion}"`,
        `"${row.conexionAutomatica}"`,
        `"${row.perfilDescargado}"`,
        `"${row.resultado}"`,
        `"${(row.observacion || '').replace(/"/g, '""')}"`
      ].join(';'))
    ].join('\n');

    // Crear un blob e iniciar descarga
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Control_Pruebas_Lineas.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Archivo CSV descargado correctamente', 'success');
  };

  // Función auxiliar para obtener colores de badges elegantes de Tailwind
  const getBadgeStyle = (val) => {
    const normalVal = val ? val.toLowerCase() : '';
    if (['sí', 'si', 'exitoso', 'exitosa', 'activa', 'datos ilimitados'].includes(normalVal)) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (['no', 'fallido', 'fallida', 'suspendida por falta de saldo/pago'].includes(normalVal)) {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    if (['pendiente', 'en progreso', 'suspendida voluntaria'].includes(normalVal)) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    if (['pospago', 'mega plus'].includes(normalVal)) {
      return 'bg-sky-50 text-sky-700 border-sky-200';
    }
    if (['prepago'].includes(normalVal)) {
      return 'bg-purple-50 text-purple-700 border-purple-200';
    }
    return 'bg-slate-50 text-slate-600 border-slate-200';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 md:p-8 font-sans">
      
      {/* Toast Alert flotante */}
      {toast.show && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg transition-all duration-300 transform translate-y-0 ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
          toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
          'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          {toast.type === 'success' && <CheckCircle className="h-5 w-5 text-emerald-600" />}
          {toast.type === 'error' && <XCircle className="h-5 w-5 text-rose-600" />}
          {toast.type === 'info' && <AlertCircle className="h-5 w-5 text-blue-600" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Cabecera de la aplicación */}
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 bg-emerald-600 text-white rounded-lg inline-flex shadow-sm">
                <FileSpreadsheet className="h-6 w-6" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Controlador Inteligente de Pruebas de Red
              </h1>
            </div>
            <p className="text-slate-500 text-sm pl-11">
              Registro homologado de aprovisionamiento, perfiles eSIM y conectividad.
            </p>
          </div>
          
          <div className="flex items-center gap-3 pl-11 md:pl-0">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3.5 py-2 text-sm border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg font-medium transition shadow-sm"
              title="Restablecer tabla a valores de ejemplo"
            >
              <RefreshCw className="h-4 w-4" />
              Restablecer
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition shadow-sm"
              title="Exportar registros a archivo Excel CSV"
            >
              <Download className="h-4 w-4" />
              Exportar a Excel
            </button>
          </div>
        </div>
      </header>

      {/* Panel de Estadísticas (Dashboard KPI Cards) */}
      <section className="max-w-7xl mx-auto mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 font-medium text-xs tracking-wider uppercase">Total de Pruebas</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Layers className="h-5 w-5" /></span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{stats.total}</span>
            <span className="text-xs text-slate-500">registradas</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 font-medium text-xs tracking-wider uppercase">Tasa de Éxito Global</span>
            <span className={`p-2 rounded-lg ${stats.porcentajeExito > 70 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              <CheckCircle className="h-5 w-5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{stats.porcentajeExito}%</span>
            <span className="text-xs text-slate-500">efectividad</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 font-medium text-xs tracking-wider uppercase">Perfiles Descargados</span>
            <span className="p-2 bg-sky-50 text-sky-600 rounded-lg"><Database className="h-5 w-5" /></span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{stats.perfilesDescargados}</span>
            <span className="text-xs text-slate-500">de {stats.total} líneas</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 font-medium text-xs tracking-wider uppercase">Conexión Automática</span>
            <span className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Wifi className="h-5 w-5" /></span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{stats.conexionAutomaticaOk}</span>
            <span className="text-xs text-slate-500">con autoconexión</span>
          </div>
        </div>
      </section>

      {/* Barra de Herramientas y Filtros */}
      <section className="max-w-7xl mx-auto mb-6 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            {/* Buscador */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por Sitio o Número..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* Filtro Modalidad */}
            <div className="w-full sm:w-48">
              <select
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                value={filterModalidad}
                onChange={(e) => setFilterModalidad(e.target.value)}
              >
                <option value="Todos">Modalidad: Todas</option>
                <option value="Prepago">Prepago</option>
                <option value="Pospago">Pospago</option>
              </select>
            </div>

            {/* Filtro Resultado */}
            <div className="w-full sm:w-48">
              <select
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                value={filterResultado}
                onChange={(e) => setFilterResultado(e.target.value)}
              >
                <option value="Todos">Resultado: Todos</option>
                <option value="Exitoso">Exitoso</option>
                <option value="Fallido">Fallido</option>
                <option value="En Progreso">En Progreso</option>
              </select>
            </div>
          </div>

          <div>
            <button
              onClick={handleAddRow}
              className="w-full lg:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-sm transition shadow"
            >
              <Plus className="h-4 w-4" />
              Agregar Fila de Prueba
            </button>
          </div>
        </div>
      </section>

      {/* Contenedor de la Tabla Principal */}
      <section className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-xs">
                <th className="px-4 py-3.5 min-w-[200px]">Sitio de Pruebas</th>
                <th className="px-4 py-3.5 min-w-[150px]">Número Utilizado</th>
                <th className="px-4 py-3.5 min-w-[150px]">Plan</th>
                <th className="px-4 py-3.5 min-w-[130px]">Modalidad</th>
                <th className="px-4 py-3.5 min-w-[110px]">Con Saldo</th>
                <th className="px-4 py-3.5 min-w-[130px]">Estatus de Línea</th>
                <th className="px-4 py-3.5 min-w-[140px]">Aprovisionamiento</th>
                <th className="px-4 py-3.5 min-w-[140px]">Prueba de Conexión</th>
                <th className="px-4 py-3.5 min-w-[120px]">¿Auto Conexión?</th>
                <th className="px-4 py-3.5 min-w-[120px]">¿Perfil Descargado?</th>
                <th className="px-4 py-3.5 min-w-[140px]">Resultado Final</th>
                <th className="px-4 py-3.5 min-w-[220px]">Observaciones</th>
                <th className="px-4 py-3.5 text-center min-w-[100px] sticky right-0 bg-slate-50 shadow-l">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length > 0 ? (
                filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition group">
                    
                    {/* Celda: Sitio de Pruebas (Editable Texto) */}
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={row.sitio}
                        onChange={(e) => handleCellChange(row.id, 'sitio', e.target.value)}
                        className="w-full bg-transparent border-0 focus:border-b focus:border-emerald-500 focus:ring-0 p-1 font-medium text-slate-800 rounded transition hover:bg-slate-100/50"
                        placeholder="Ingresa el sitio"
                      />
                    </td>

                    {/* Celda: Número Utilizado (Editable Texto) */}
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={row.numero}
                        onChange={(e) => handleCellChange(row.id, 'numero', e.target.value)}
                        className="w-full bg-transparent border-0 focus:border-b focus:border-emerald-500 focus:ring-0 p-1 text-slate-700 font-mono text-xs rounded transition hover:bg-slate-100/50"
                        placeholder="+00 0000-0000"
                      />
                    </td>

                    {/* Celda: Plan (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.plan}
                        onChange={(e) => handleCellChange(row.id, 'plan', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.plan)}`}
                      >
                        {options.plan.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Modalidad (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.modalidad}
                        onChange={(e) => handleCellChange(row.id, 'modalidad', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.modalidad)}`}
                      >
                        {options.modalidad.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Con Saldo (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.conSaldo}
                        onChange={(e) => handleCellChange(row.id, 'conSaldo', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.conSaldo)}`}
                      >
                        {options.conSaldo.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Estatus de Línea (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.estatusLinea}
                        onChange={(e) => handleCellChange(row.id, 'estatusLinea', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.estatusLinea)}`}
                      >
                        {options.estatusLinea.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Aprovisionamiento (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.aprovisionamiento}
                        onChange={(e) => handleCellChange(row.id, 'aprovisionamiento', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.aprovisionamiento)}`}
                      >
                        {options.aprovisionamiento.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Prueba de Conexión (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.pruebaConexion}
                        onChange={(e) => handleCellChange(row.id, 'pruebaConexion', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.pruebaConexion)}`}
                      >
                        {options.pruebaConexion.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Conexión Automática? (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.conexionAutomatica}
                        onChange={(e) => handleCellChange(row.id, 'conexionAutomatica', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.conexionAutomatica)}`}
                      >
                        {options.conexionAutomatica.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Perfil Descargado? (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3">
                      <select
                        value={row.perfilDescargado}
                        onChange={(e) => handleCellChange(row.id, 'perfilDescargado', e.target.value)}
                        className={`w-full py-1 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.perfilDescargado)}`}
                      >
                        {options.perfilDescargado.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Resultado de la Prueba (Dropdown de Selección Simple) */}
                    <td className="px-4 py-3 font-semibold">
                      <select
                        value={row.resultado}
                        onChange={(e) => handleCellChange(row.id, 'resultado', e.target.value)}
                        className={`w-full py-1.5 px-3 rounded-lg border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${getBadgeStyle(row.resultado)}`}
                      >
                        {options.resultado.map(opt => (
                          <option key={opt} value={opt} className="bg-white text-slate-800 font-normal">{opt}</option>
                        ))}
                      </select>
                    </td>

                    {/* Celda: Observación (Editable Texto Libre) */}
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={row.observacion || ''}
                        onChange={(e) => handleCellChange(row.id, 'observacion', e.target.value)}
                        className="w-full bg-transparent border-0 focus:border-b focus:border-emerald-500 focus:ring-0 p-1 text-slate-700 text-xs rounded transition hover:bg-slate-100/50"
                        placeholder="Añadir comentarios o notas..."
                      />
                    </td>

                    {/* Acciones de la fila */}
                    <td className="px-4 py-3 text-center sticky right-0 bg-white group-hover:bg-slate-50/70 transition border-l border-slate-100 shadow-l">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleDuplicateRow(row)}
                          title="Duplicar Registro"
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRow(row.id)}
                          title="Eliminar Registro"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="13" className="px-4 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="h-8 w-8 text-slate-300" />
                      <p className="font-medium text-slate-500">Ningún dato coincide con los filtros aplicados</p>
                      <button
                        onClick={handleReset}
                        className="mt-2 text-xs text-emerald-600 hover:text-emerald-700 underline font-medium"
                      >
                        Limpiar todos los filtros
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pie de tabla / Info del conteo */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 flex items-center justify-between text-xs text-slate-500">
          <div>
            Mostrando <span className="font-semibold text-slate-700">{filteredRows.length}</span> de <span className="font-semibold text-slate-700">{rows.length}</span> registros totales.
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Haz clic en cualquier celda para editar el texto o seleccionar una opción.</span>
          </div>
        </div>
      </section>
    </div>
  );
}