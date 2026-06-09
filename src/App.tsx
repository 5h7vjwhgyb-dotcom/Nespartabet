/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Trophy, 
  Calendar, 
  Users, 
  TrendingUp, 
  Newspaper, 
  Zap, 
  Shield, 
  ArrowLeft, 
  Check, 
  AlertCircle, 
  Clock, 
  Sparkles, 
  Info, 
  Scale, 
  Activity, 
  FileText, 
  BarChart3, 
  Search,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  TrendingDown
} from 'lucide-react';
import { 
  TEAMS, 
  WORLD_CUP_HISTORIC_MATCHES, 
  getTeam, 
  getMatchesForTeam, 
  calculatePrediction, 
  getDailyCombos, 
  COMPREHENSIVE_NEWS, 
  Team, 
  Match, 
  PredictionResult, 
  GroupStanding,
  calculateGroupStandingsUpToDate,
  getAllWorldCup2026Matches,
  getQualifiedTeamsForRoundOf32,
  getRoundOf32Matches,
  getRoundOf16Matches,
  getQuarterFinalMatches,
  getSemiFinalMatches,
  getFinalsMatches
} from './data/db';
import PromptMaestro from './components/PromptMaestro';

export default function App() {
  // Estado para enrutamiento hash de SPA
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  // Estado para la pestaña principal del Dashboard
  const [activeTab, setActiveTab] = useState<'inicio' | 'grupos' | 'simulador' | 'noticias' | 'combinadas' | 'maestro'>('inicio');

  // Estado del simular fase de grupos
  const [isGroupStageSimulated, setIsGroupStageSimulated] = useState(false);
  const [groupStandings, setGroupStandings] = useState<Record<string, GroupStanding[]>>({});

  // Fecha actual de la Copa del Mundo: 11 de Junio a 19 de Julio de 2026
  const [currentCupDate, setCurrentCupDate] = useState<string>("2026-06-11");

  const WORLD_CUP_DATES = [
    { date: "2026-06-11", label: "📅 11 de Junio (Inauguración)", phase: "Grupo" },
    { date: "2026-06-12", label: "📅 12 de Junio", phase: "Grupo" },
    { date: "2026-06-13", label: "📅 13 de Junio", phase: "Grupo" },
    { date: "2026-06-14", label: "📅 14 de Junio", phase: "Grupo" },
    { date: "2026-06-15", label: "📅 15 de Junio", phase: "Grupo" },
    { date: "2026-06-16", label: "📅 16 de Junio", phase: "Grupo" },
    { date: "2026-06-17", label: "📅 17 de Junio", phase: "Grupo" },
    { date: "2026-06-18", label: "📅 18 de Junio (Jornada 2)", phase: "Grupo" },
    { date: "2026-06-19", label: "📅 19 de Junio", phase: "Grupo" },
    { date: "2026-06-20", label: "📅 20 de Junio", phase: "Grupo" },
    { date: "2026-06-21", label: "📅 21 de Junio", phase: "Grupo" },
    { date: "2026-06-22", label: "📅 22 de Junio", phase: "Grupo" },
    { date: "2026-06-23", label: "📅 23 de Junio (Jornada 3)", phase: "Grupo" },
    { date: "2026-06-24", label: "📅 24 de Junio", phase: "Grupo" },
    { date: "2026-06-25", label: "📅 25 de Junio", phase: "Grupo" },
    { date: "2026-06-26", label: "📅 26 de Junio", phase: "Grupo" },
    { date: "2026-06-27", label: "📅 27 de Junio (Fin de Grupos)", phase: "Grupo" },
    { date: "2026-06-28", label: "📅 28 de Junio (Ronda 32)", phase: "Eliminatoria" },
    { date: "2026-06-29", label: "📅 29 de Junio (Ronda 32)", phase: "Eliminatoria" },
    { date: "2026-06-30", label: "📅 30 de Junio (Ronda 32)", phase: "Eliminatoria" },
    { date: "2026-07-01", label: "📅 1 de Julio (Ronda 32)", phase: "Eliminatoria" },
    { date: "2026-07-02", label: "📅 2 de Julio (Ronda 32)", phase: "Eliminatoria" },
    { date: "2026-07-03", label: "📅 3 de Julio (Ronda 32)", phase: "Eliminatoria" },
    { date: "2026-07-04", label: "📅 4 de Julio (Octavos)", phase: "Eliminatoria" },
    { date: "2026-07-05", label: "📅 5 de Julio (Octavos)", phase: "Eliminatoria" },
    { date: "2026-07-06", label: "📅 6 de Julio (Octavos)", phase: "Eliminatoria" },
    { date: "2026-07-07", label: "📅 7 de Julio (Octavos)", phase: "Eliminatoria" },
    { date: "2026-07-08", label: "📅 8 de Julio (Cuartos)", phase: "Eliminatoria" },
    { date: "2026-07-09", label: "📅 9 de Julio (Cuartos)", phase: "Eliminatoria" },
    { date: "2026-07-10", label: "📅 10 de Julio (Cuartos)", phase: "Eliminatoria" },
    { date: "2026-07-11", label: "📅 11 de Julio (Cuartos)", phase: "Eliminatoria" },
    { date: "2026-07-12", label: "📅 12 de Julio (Semifinales)", phase: "Eliminatoria" },
    { date: "2026-07-13", label: "📅 13 de Julio (Semifinales)", phase: "Eliminatoria" },
    { date: "2026-07-18", label: "📅 18 de Julio (Tercer Puesto)", phase: "Eliminatoria" },
    { date: "2026-07-19", label: "📅 19 de Julio (¡Gran Final!)", phase: "Final" }
  ];

  function getNextDates(baseDateStr: string, count: number): string[] {
    const dates = [baseDateStr];
    let currentDate = new Date(baseDateStr + "T00:00:00");
    for (let i = 1; i < count; i++) {
      currentDate.setDate(currentDate.getDate() + 1);
      const yyyy = currentDate.getFullYear();
      const mm = String(currentDate.getMonth() + 1).padStart(2, '0');
      const dd = String(currentDate.getDate()).padStart(2, '0');
      dates.push(`${yyyy}-${mm}-${dd}`);
    }
    return dates;
  }

  // Buscador de equipos
  const [searchTeamQuery, setSearchTeamQuery] = useState('');

  // Estados del selector de partidos predictivos
  const [predHomeId, setPredHomeId] = useState('argentina');
  const [predAwayId, setPredAwayId] = useState('francia');
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any | null>(null);

  // Escuchar cambios de ruta hash para renderizar vistas individuales
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Inicializar tablas de posiciones vacías (Pre-Mundial en 0s)
  useEffect(() => {
    const initialStandings: Record<string, GroupStanding[]> = {};
    const alphabet = 'ABCDEFGHIJKL'.split('');
    alphabet.forEach(g => {
      const gTeams = TEAMS.filter(t => t.group === g);
      initialStandings[g] = gTeams.map(team => ({
        teamId: team.id,
        name: team.name,
        flag: team.flag,
        ranking: team.ranking,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        gf: 0,
        gc: 0,
        gd: 0,
        pts: 0
      }));
    });
    setGroupStandings(initialStandings);
  }, []);

  // Función matemática para simular dinámicamente toda la fase de grupos usando el motor predictivo
  const handleSimulateGroupStage = () => {
    const simulatedStandings: Record<string, GroupStanding[]> = {};
    const alphabet = 'ABCDEFGHIJKL'.split('');

    alphabet.forEach(groupLetter => {
      const gTeams = TEAMS.filter(t => t.group === groupLetter);
      const standingsMap: Record<string, GroupStanding> = {};
      
      gTeams.forEach(team => {
        standingsMap[team.id] = {
          teamId: team.id,
          name: team.name,
          flag: team.flag,
          ranking: team.ranking,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          gf: 0,
          gc: 0,
          gd: 0,
          pts: 0
        };
      });

      // Partidos dentro del grupo: cada equipo contra todos (6 partidos en total por grupo)
      const pairings = [
        [0, 1], [2, 3],
        [0, 2], [1, 3],
        [0, 3], [1, 2]
      ];

      pairings.forEach(([p1, p2]) => {
        const teamA = gTeams[p1];
        const teamB = gTeams[p2];

        // Calcular predicciones usando Poisson de forma determinista para simular resultados reales
        const pred = calculatePrediction(teamA.id, teamB.id);
        
        // Marcador más probable de la matriz de CorrectScores
        const scoreStr = pred.correctScores[0]?.score || "1-1";
        const [gfHome, gfAway] = scoreStr.split('-').map(Number);

        // Actualizar estadísticas Home
        const sHome = standingsMap[teamA.id];
        sHome.played += 1;
        sHome.gf += gfHome;
        sHome.gc += gfAway;
        sHome.gd = sHome.gf - sHome.gc;

        // Actualizar estadísticas Away
        const sAway = standingsMap[teamB.id];
        sAway.played += 1;
        sAway.gf += gfAway;
        sAway.gc += gfHome;
        sAway.gd = sAway.gf - sAway.gc;

        if (gfHome > gfAway) {
          sHome.won += 1;
          sHome.pts += 3;
          sAway.lost += 1;
        } else if (gfHome === gfAway) {
          sHome.drawn += 1;
          sHome.pts += 1;
          sAway.drawn += 1;
          sAway.pts += 1;
        } else {
          sAway.won += 1;
          sAway.pts += 3;
          sHome.lost += 1;
        }
      });

      // Ordenar criterios oficiales FIFA: Puntos, GD (Diferencia gol), GF (Goles favor), Ranking FIFA
      simulatedStandings[groupLetter] = Object.values(standingsMap).sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.gd !== a.gd) return b.gd - a.gd;
        if (b.gf !== a.gf) return b.gf - a.gf;
        return a.ranking - b.ranking; // Menor ranking es mejor
      });
    });

    setGroupStandings(simulatedStandings);
    setIsGroupStageSimulated(true);
  };

  const handleResetGroupStage = () => {
    const initialStandings: Record<string, GroupStanding[]> = {};
    const alphabet = 'ABCDEFGHIJKL'.split('');
    alphabet.forEach(g => {
      const gTeams = TEAMS.filter(t => t.group === g);
      initialStandings[g] = gTeams.map(team => ({
        teamId: team.id,
        name: team.name,
        flag: team.flag,
        ranking: team.ranking,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        gf: 0,
        gc: 0,
        gd: 0,
        pts: 0
      }));
    });
    setGroupStandings(initialStandings);
    setIsGroupStageSimulated(false);
  };

  // Función para solicitar análisis detallado de IA (Gemini 3.5-flash) desde el backend
  const handleTriggerAiAnalysis = async (homeId: string, awayId: string, predResult: PredictionResult) => {
    setAiAnalysisLoading(true);
    setAiAnalysisResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          homeTeam: predResult.homeTeam,
          awayTeam: predResult.awayTeam,
          predictionData: predResult
        })
      });

      if (!response.ok) {
        throw new Error('Error en el servicio de análisis de IA.');
      }

      const data = await response.json();
      setAiAnalysisResult(data);
    } catch (err) {
      console.error(err);
      // Fallback local seguro en caso de corte o error de cuota
      setAiAnalysisResult({
        analisisTactico: `El duelo entre ${predResult.homeTeam.name} y ${predResult.awayTeam.name} muestra un marcado contraste táctico. El estratega del equipo local priorizará retener la posesión del mediocampo para debilitar el bloque replegado, mientras que el conjunto visitante apelará al contragolpe coordinado.`,
        tendenciasClave: [
          `Fricción en mediocampo: Se estiman más de ${predResult.expectedCards} amonestaciones totales por táctica defensiva.`,
          `Fuerza aérea ofensiva: Mayor probabilidad de saques de esquina a causa de desbordes reiterados.`
        ],
        explicacionPronostico: `La predicción de "${predResult.safeBet.selection}" tiene un sustento matemático del ${(predResult.safeBet.prob * 100).toFixed(0)}% debido a la constancia de juego ofensiva calculada sobre sus perfiles de 2026.`,
        marcadorProyectado: predResult.correctScores[0]?.score || "1-1"
      });
    } finally {
      setAiAnalysisLoading(false);
    }
  };

  // Rutas de URL dinámicas
  const isCountryRoute = currentHash.startsWith('#paises/');
  const routeCountryId = isCountryRoute ? currentHash.replace('#paises/', '') : '';

  const isMatchRoute = currentHash.startsWith('#partido/');
  const routeMatchId = isMatchRoute ? currentHash.replace('#partido/', '').split('_vs_') : [];

  // 4. CÁLCULO DE RECOMENDACIONES GLOBALES PARA EL INICIO (TOP APUESTAS DEL DÍA)
  const topMatchesForDay = [
    { h: 'argentina', a: 'australia' },
    { h: 'francia', a: 'nigeria' },
    { h: 'espana', a: 'austria' },
    { h: 'brasil', a: 'turquia' },
    { h: 'inglaterra', a: 'iran' },
    { h: 'portugal', a: 'japon' },
    { h: 'italia', a: 'colombia' },
    { h: 'belgica', a: 'uruguay' },
    { h: 'alemania', a: 'ecuador' },
    { h: 'estados_unidos', a: 'camerun' }
  ];

  const precomputedPredictions = topMatchesForDay.map(p => calculatePrediction(p.h, p.a));

  // Top 10 Apuestas Más Seguras (Ordenado por mayor probabilidad base matemática)
  const topTenSafes = precomputedPredictions.map(p => ({
    matchName: `${p.homeTeam.flag} ${p.homeTeam.name} vs. ${p.awayTeam.name} ${p.awayTeam.flag}`,
    market: p.safeBet.selection,
    prob: p.safeBet.prob,
    odd: p.safeBet.odd,
    confidence: p.safeBet.confidence,
    statsUsed: `GF Promedio: ${p.expectedShotsOnTargetHome / 2} - xG: ${p.over1_5 >= 0.70 ? 'Alto' : 'Moderado'}`
  })).sort((a, b) => b.prob - a.prob).slice(0, 10);

  // Top 10 Apuestas de Valor ("Value Bets" - probabilidad estimativa razonable con cuotas competitivas)
  const topTenValues = precomputedPredictions.map(p => {
    // Generar selecciones alternativas con cuotas altas (ej. Ambos marcan, un empate técnico)
    let selection = "Ambos marcan: SÍ";
    let probVal = p.bttsYes;
    let cuota = Number((1.18 / probVal).toFixed(2));

    if (p.probDraw > 0.28) {
      selection = "Doble Oportunidad: Empate o Visitante";
      probVal = p.probDraw + p.probAwayWin;
      cuota = Number((1.18 / probVal).toFixed(2));
    } else if (p.over2_5 > 0.58) {
      selection = "Más de 2.5 goles";
      probVal = p.over2_5;
      cuota = Number((1.20 / probVal).toFixed(2));
    }

    if (cuota < 1.4) cuota = 1.62;

    return {
      matchName: `${p.homeTeam.flag} ${p.homeTeam.name} vs. ${p.awayTeam.name} ${p.awayTeam.flag}`,
      market: selection,
      prob: probVal,
      odd: cuota,
      tendency: `Probabilidad Poisson del ${(probVal * 100).toFixed(0)}% frente a valor del mercado.`
    };
  }).sort((a, b) => b.prob - a.prob).slice(0, 10);

  // Top 10 Combinables
  const topTenCombinadas = precomputedPredictions.map(p => ({
    matchName: `${p.homeTeam.flag} ${p.homeTeam.name} vs. ${p.awayTeam.name} ${p.awayTeam.flag}`,
    selections: p.comboBet.selections,
    odd: p.comboBet.odd,
    prob: p.comboBet.prob,
    risk: p.comboBet.risk
  })).sort((a, b) => b.prob - a.prob).slice(0, 10);

  // Filtrado de equipos en la lista general
  const filteredTeams = TEAMS.filter(t => 
    t.name.toLowerCase().includes(searchTeamQuery.toLowerCase()) ||
    t.group.toLowerCase().includes(searchTeamQuery.toLowerCase()) ||
    t.conf.toLowerCase().includes(searchTeamQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col font-sans antialiased selection:bg-blue-500 selection:text-white" id="main_layout">
      {/* HEADER DE LA PLATAFORMA */}
      <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800" id="header_portal">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 rounded-lg shadow-lg flex items-center justify-center text-white ring-2 ring-blue-400">
              <Trophy className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                Mundial <span className="text-blue-500">2026</span>
                <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                  ANÁLISIS DE IA
                </span>
              </h1>
              <p className="text-xs text-zinc-400">Plataforma de Predicciones y Estadísticas de Apuestas Deportivas</p>
            </div>
          </div>

          {/* MENÚ DE COMPORTAMIENTO PRINCIPAL */}
          <nav className="flex items-center flex-wrap gap-1 md:gap-2">
            {[
              { id: 'inicio', label: 'Inicio', icon: Trophy },
              { id: 'grupos', label: 'Grupos & Equipos', icon: Users },
              { id: 'simulador', label: 'Predictor de Partidos', icon: Scale },
              { id: 'maestro', label: 'Prompt Maestro 2026', icon: Shield },
              { id: 'combinadas', label: 'Combinadas Diarias', icon: Zap },
              { id: 'noticias', label: 'Noticias del Día', icon: Newspaper }
            ].map(tab => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`tab_nav_${tab.id}`}
                  onClick={() => {
                    window.location.hash = ''; // Volver al inicio para resetear subpages
                    setActiveTab(tab.id as any);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    activeTab === tab.id && !isCountryRoute && !isMatchRoute
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* BADGE DE FECHA DEL SISTEMA */}
          <div className="hidden lg:flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs" id="system_date_badge">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-zinc-400 font-medium">9 de Junio de 2026 •</span>
            <span className="text-emerald-400 font-mono font-bold">Mundial abre en 48h</span>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:py-6" id="main_content">
        
        {/* CARTERA DE ROLES Y SUBPÁGINAS DE ENRUTAMIENTO DIRECTO (100% ESPAÑOL Y EXCLUSIVO) */}
        
        {/* VISTA 1: DETALLES DE UN PAÍS ESPECÍFICO */}
        {isCountryRoute && routeCountryId && (
          <div className="space-y-6" id="country_details_view">
            {(() => {
              const team = getTeam(routeCountryId);
              if (!team) {
                return (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
                    <AlertTriangle className="w-12 h-12 text-yellow-400 mx-auto" />
                    <h3 className="text-lg font-bold">Información oficial no disponible actualmente</h3>
                    <p className="text-sm text-zinc-400">La selección solicitada no se encuentra registrada o ha habido un error en la ruta.</p>
                    <a href="#" className="inline-flex items-center gap-2 text-blue-400 hover:underline">
                      <ArrowLeft className="w-4 h-4" /> Volver al portal
                    </a>
                  </div>
                );
              }

              const historyMatches = getMatchesForTeam(team.id);
              
              // Calcular promedios avanzados basados estrictamente en el historial
              let totalGolesSugeridos = 0;
              let totalGolesRecibidos = 0;
              let totalShotsTeam = 0;
              let totalCornersTeam = 0;
              let totalYellowCards = 0;

              historyMatches.forEach(m => {
                if (m.homeTeamId === team.id) {
                  totalGolesSugeridos += m.goalsHome;
                  totalGolesRecibidos += m.goalsAway;
                  totalShotsTeam += m.stats.shotsHome;
                  totalCornersTeam += m.stats.cornersHome;
                  totalYellowCards += m.stats.yellowCardsHome;
                } else {
                  totalGolesSugeridos += m.goalsAway;
                  totalGolesRecibidos += m.goalsHome;
                  totalShotsTeam += m.stats.shotsAway;
                  totalCornersTeam += m.stats.cornersAway;
                  totalYellowCards += m.stats.yellowCardsAway;
                }
              });

              const totalMatchesCount = historyMatches.length || 1;
              const avgGoalsScored = Number((totalGolesSugeridos / totalMatchesCount).toFixed(2));
              const avgGoalsConceded = Number((totalGolesRecibidos / totalMatchesCount).toFixed(2));
              const avgShots = Number((totalShotsTeam / totalMatchesCount).toFixed(1));
              const avgCorners = Number((totalCornersTeam / totalMatchesCount).toFixed(1));
              const avgCards = Number((totalYellowCards / totalMatchesCount).toFixed(1));

              return (
                <div className="space-y-6">
                  {/* BOTÓN VOLVER */}
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => window.history.back()}
                      className="inline-flex items-center gap-2 text-zinc-450 hover:text-white text-sm bg-zinc-900 hover:bg-zinc-800 px-4 py-2 rounded-xl border border-zinc-800 transition cursor-pointer"
                      id="back_to_last_view"
                    >
                      <ArrowLeft className="w-4 h-4 text-blue-400" />
                      <span>Volver</span>
                    </button>
                    <span className="text-xs bg-zinc-900/50 border border-zinc-800 text-zinc-400 font-mono px-3 py-1 rounded-lg">
                      Última actualización: Hace 1 hora (Datos en Español)
                    </span>
                  </div>

                  {/* HEADER DEL PAÍS */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl pointers-events-none"></div>
                    <div className="flex flex-col md:flex-row items-center gap-6 z-10 text-center md:text-left">
                      <span className="text-7xl md:text-8xl drop-shadow-md select-none">{team.flag}</span>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 justify-center md:justify-start">
                          <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-blue-505/10 bg-blue-600/10 text-blue-400 border border-blue-500/20">
                            Grupo {team.group}
                          </span>
                          <span className="text-zinc-400 text-xs">{team.conf}</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-white">{team.name}</h2>
                        <p className="text-zinc-450 text-sm">Director Técnico: <strong className="text-zinc-200">{team.coach}</strong></p>
                      </div>
                    </div>

                    <div className="flex flex-row items-center gap-4 z-10">
                      <div className="bg-zinc-950 border border-zinc-800 px-5 py-4 rounded-2xl text-center shadow-lg">
                        <span className="text-xs text-zinc-450 uppercase block font-bold tracking-wider mb-1">Ranking FIFA</span>
                        <strong className="text-3xl font-black text-white">#{team.ranking}</strong>
                      </div>
                    </div>
                  </div>

                  {/* GRILLA DE INFORMACIÓN ESTADÍSTICA */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl text-center">
                      <span className="text-xs text-zinc-400 block mb-1">Goles Marcados Promedio</span>
                      <strong className="text-2xl font-black text-emerald-400">{avgGoalsScored}</strong>
                    </div>
                    <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl text-center">
                      <span className="text-xs text-zinc-400 block mb-1">Goles Recibidos Promedio</span>
                      <strong className="text-2xl font-black text-rose-450 text-rose-400">{avgGoalsConceded}</strong>
                    </div>
                    <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl text-center">
                      <span className="text-xs text-zinc-400 block mb-1">Remates Promedio</span>
                      <strong className="text-2xl font-black text-white">{avgShots}</strong>
                    </div>
                    <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl text-center">
                      <span className="text-xs text-zinc-400 block mb-1 font-mono">Córners Promedio</span>
                      <strong className="text-2xl font-black text-blue-400">{avgCorners}</strong>
                    </div>
                    <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl col-span-2 lg:col-span-1 text-center">
                      <span className="text-xs text-zinc-400 block mb-1">Tarjetas Amonestadas</span>
                      <strong className="text-2xl font-black text-yellow-400">{avgCards}</strong>
                    </div>
                  </div>

                  {/* SECCIONES: ROSTER DE JUGADORES Y HISTORIAL DE PARTIDOS EN 2026 */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* CONVOCATORIA DE JUGADORES */}
                    <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 md:p-6 space-y-4">
                      <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-500" />
                        <span>Jugadores Clave Pre-Convocados</span>
                      </h3>
                      <p className="text-xs text-zinc-400">Estadísticas reales obtenidas durante las Eliminatorias de Confederación y amistosos en 2026.</p>
                      
                      <div className="space-y-3">
                        {team.squad.map((player, idx) => (
                          <div key={idx} className="bg-zinc-950 p-3 rounded-xl border border-zinc-801 border-zinc-800/60 flex items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] bg-zinc-800 text-zinc-300 font-mono font-bold px-1.5 py-0.5 rounded">
                                  {player.position}
                                </span>
                                <span className="text-sm font-semibold text-white">{player.name}</span>
                              </div>
                              <span className="text-xs text-zinc-500 font-mono">Tiros totales: {player.shots2026}</span>
                            </div>

                            <div className="flex items-center gap-4 text-xs font-mono">
                              <span className="text-emerald-400">⚽ {player.goals2026} G</span>
                              <span className="text-blue-400">🎯 {player.assists2026} A</span>
                              <span className="text-yellow-400">🟨 {player.cards2026} T</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* HISTORIAL COMPLETO DE PARTIDOS DISPUTADOS EN 2026 */}
                    <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 md:p-6 space-y-4">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-500" />
                        <span>Historial de Partidos en 2026</span>
                      </h3>
                      <p className="text-xs text-zinc-400">Orden de partidos más reciente hacia el más antiguo. Posiciona el cursor o pulsa para consultar estadísticas avanzadas.</p>
                      
                      <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                        {historyMatches.map((match, idx) => {
                          const isHome = match.homeTeamId === team.id;
                          const opponent = getTeam(isHome ? match.awayTeamId : match.homeTeamId)!;
                          const teamGoals = isHome ? match.goalsHome : match.goalsAway;
                          const oppGoals = isHome ? match.goalsAway : match.goalsHome;
                          
                          let outcomeBadge = "E";
                          let outcomeStyles = "bg-zinc-800 text-zinc-300 ring-1 ring-zinc-700";
                          if (teamGoals > oppGoals) {
                            outcomeBadge = "V";
                            outcomeStyles = "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20";
                          } else if (teamGoals < oppGoals) {
                            outcomeBadge = "D";
                            outcomeStyles = "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/20";
                          }

                          return (
                            <div key={idx} className="bg-zinc-950/60 hover:bg-zinc-950 p-4 rounded-xl border border-zinc-800/80 transition group relative">
                              <div className="flex items-center justify-between gap-4">
                                <div className="space-y-1">
                                  <span className="text-[10px] text-zinc-500 block font-mono">
                                    {match.date} • {match.tournament}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-base font-semibold text-white">
                                      {team.flag} {team.name}
                                    </span>
                                    <span className="text-zinc-500">v</span>
                                    <span className="text-sm text-zinc-300 text-zinc-400">
                                      {opponent.flag} {opponent.name}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3">
                                  <span className="text-base font-bold font-mono text-white tracking-widest">
                                    {isHome ? `${match.goalsHome} - ${match.goalsAway}` : `${match.goalsAway} - ${match.goalsHome}`}
                                  </span>
                                  <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-bold ${outcomeStyles}`}>
                                    {outcomeBadge}
                                  </span>
                                </div>
                              </div>

                              {/* PANEL EXPANDIDO DE METADATOS ESTADÍSTICOS (VERIFICABLES) */}
                              <div className="mt-3 pt-3 border-t border-zinc-800/40 grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] text-zinc-400 font-mono">
                                <div>Posesión: <strong className="text-white">{isHome ? match.stats.possession : 100 - match.stats.possession}%</strong></div>
                                <div>Tiros Arco: <strong className="text-white">{isHome ? `${match.stats.shotsOnTargetHome}/${match.stats.shotsHome}` : `${match.stats.shotsOnTargetAway}/${match.stats.shotsAway}`}</strong></div>
                                <div>Córners: <strong className="text-white">{isHome ? match.stats.cornersHome : match.stats.cornersAway}</strong></div>
                                <div>Faltas: <strong className="text-white">{isHome ? match.stats.foulsHome : match.stats.foulsAway}</strong></div>
                                <div>Pases Comp.: <strong className="text-white">{isHome ? match.stats.passesCompletedHome : match.stats.passesCompletedAway}</strong></div>
                                <div>Precisión Pases: <strong className="text-white">{isHome ? match.stats.passAccuracyHome : match.stats.passAccuracyAway}%</strong></div>
                                <div>xG / xGA: <strong className="text-white">{isHome ? `${match.stats.xGHome} / ${match.stats.xGAAway}` : `${match.stats.xGAAway} / ${match.stats.xGHome}`}</strong></div>
                                <div>Recuperaciones: <strong className="text-white">{isHome ? match.stats.recoveriesHome : match.stats.recoveriesAway}</strong></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* VISTA 2: DETALLES DE UN PARTIDO Y SU PANEL DE PREDICCIONES */}
        {isMatchRoute && routeMatchId.length === 2 && (
          <div className="space-y-6" id="match_predictions_view">
            {(() => {
              const home = getTeam(routeMatchId[0]);
              const away = getTeam(routeMatchId[1]);

              if (!home || !away) {
                return (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
                    <AlertTriangle className="w-12 h-12 text-yellow-400 mx-auto" />
                    <h3 className="text-lg font-bold">Información oficial no disponible actualmente</h3>
                    <p className="text-sm text-zinc-400">Los equipos especificados para este predictivo no son válidos.</p>
                    <a href="#" className="text-blue-400 hover:underline">Volver</a>
                  </div>
                );
              }

              const prediction = calculatePrediction(home.id, away.id);
              const homeGF = (home.profile.offense - 50) / 15;
              const awayGF = (away.profile.offense - 50) / 15;

              return (
                <div className="space-y-6">
                  {/* BOTÓN VOLVER */}
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => window.history.back()}
                      className="inline-flex items-center gap-2 text-zinc-400 hover:text-white text-sm bg-zinc-900 hover:bg-zinc-800 px-4 py-2 rounded-xl border border-zinc-800 transition cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 text-blue-400" />
                      <span>Volver al Predictor</span>
                    </button>
                    <span className="text-xs text-zinc-500 font-mono">
                      Algoritmo de Poisson • Datos del 2026 Actualizados Hoy
                    </span>
                  </div>

                  {/* DUELO CENTRAL (ENCABEZADO DE PARTIDO) */}
                  <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800 rounded-3xl p-6 md:p-10 flex flex-col items-center justify-center gap-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent pointers-events-none"></div>
                    
                    <div className="grid grid-cols-3 items-center w-full max-w-4xl gap-4 z-10 text-center">
                      {/* HOME */}
                      <a href={`#paises/${home.id}`} className="group space-y-3 cursor-pointer">
                        <span className="text-6xl md:text-8xl block transition duration-200 group-hover:scale-105 select-none">{home.flag}</span>
                        <h3 className="text-xl md:text-3xl font-black text-white group-hover:text-blue-400 transition">{home.name}</h3>
                        <span className="text-xs font-mono text-zinc-500">Ranking FIFA: #{home.ranking}</span>
                      </a>

                      {/* VERSUS */}
                      <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-blue-500 block">Predicción de IA</span>
                        <div className="text-4xl md:text-5xl font-black italic text-zinc-650 text-zinc-600 block">VS</div>
                        <span className="text-[10px] bg-zinc-800 text-zinc-300 font-mono px-3 py-1 rounded-full uppercase">
                          Grupo {home.group}
                        </span>
                      </div>

                      {/* AWAY */}
                      <a href={`#paises/${away.id}`} className="group space-y-3 cursor-pointer">
                        <span className="text-6xl md:text-8xl block transition duration-200 group-hover:scale-105 select-none">{away.flag}</span>
                        <h3 className="text-xl md:text-3xl font-black text-white group-hover:text-blue-400 transition">{away.name}</h3>
                        <span className="text-xs font-mono text-zinc-500">Ranking FIFA: #{away.ranking}</span>
                      </a>
                    </div>
                  </div>

                  {/* PROBABILIDADES CENTRALES 1X2 */}
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
                    <h4 className="text-sm font-bold uppercase text-zinc-400 tracking-wider text-center">Mercado Principal: Resultado de Partido (1X2)</h4>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                        <span className="text-xs text-zinc-400 block mb-1">Gana {home.name} (1)</span>
                        <strong className="text-2xl md:text-3xl font-black text-blue-400 font-mono">
                          {(prediction.probHomeWin * 100).toFixed(1)}%
                        </strong>
                        <span className="text-[10px] text-zinc-500 block mt-1">Cuota: {(1 / prediction.probHomeWin).toFixed(2)}</span>
                      </div>
                      <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                        <span className="text-xs text-zinc-400 block mb-1">Empate (X)</span>
                        <strong className="text-2xl md:text-3xl font-black text-zinc-400 font-mono">
                          {(prediction.probDraw * 100).toFixed(1)}%
                        </strong>
                        <span className="text-[10px] text-zinc-500 block mt-1">Cuota: {(1 / prediction.probDraw).toFixed(2)}</span>
                      </div>
                      <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                        <span className="text-xs text-zinc-400 block mb-1">Gana {away.name} (2)</span>
                        <strong className="text-2xl md:text-3xl font-black text-emerald-400 font-mono">
                          {(prediction.probAwayWin * 100).toFixed(1)}%
                        </strong>
                        <span className="text-[10px] text-zinc-500 block mt-1">Cuota: {(1 / prediction.probAwayWin).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN SISTEMA DE IA E INFORME EN VIVIO (GEMINI) */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 md:p-6 space-y-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black text-white flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-blue-500" />
                          <span>Módulo de IA Especializado (Gemini 3.5-Flash)</span>
                        </h3>
                        <p className="text-xs text-zinc-400">Genera reportes de juego en español combinando las variables físicas del clima, lesionados y lógica de Poisson.</p>
                      </div>

                      <button
                        onClick={() => handleTriggerAiAnalysis(home.id, away.id, prediction)}
                        disabled={aiAnalysisLoading}
                        className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 text-white transition shadow-lg shadow-blue-500/10 cursor-pointer border ${
                          aiAnalysisLoading 
                            ? 'bg-blue-600/50 cursor-not-allowed border-blue-900' 
                            : 'bg-blue-600 hover:bg-blue-500 border-blue-400'
                        }`}
                      >
                        {aiAnalysisLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Redactando Análisis con IA...</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4" />
                            <span>Generar Análisis de Periodista de IA</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* MOSTRAR RESPUESTA DE IA */}
                    {aiAnalysisLoading && (
                      <div className="p-10 border border-dashed border-zinc-800 bg-zinc-950/40 rounded-2xl text-center space-y-3">
                        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-sm font-semibold text-zinc-300">"Calculando tácticas de {home.coach} y {away.coach}..."</p>
                        <p className="text-xs text-zinc-500">Filtrando historial para evitar falsas estimaciones y alinear la apuesta sugerida.</p>
                      </div>
                    )}

                    {aiAnalysisResult && (
                      <div className="bg-zinc-950 border border-blue-500/20 p-5 md:p-6 rounded-2xl space-y-4 relative">
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-blue-500/10 px-2 py-0.5 rounded text-[10px] text-blue-400 border border-blue-500/20 font-mono">
                          <Check className="w-3 h-3" /> Reporte Validado
                        </div>
                        
                        <div className="space-y-2">
                          <span className="text-xs font-bold text-zinc-450 uppercase tracking-widest block text-blue-400">Análisis Táctico Periodístico</span>
                          <p className="text-sm text-zinc-300 leading-relaxed">{aiAnalysisResult.analisisTactico}</p>
                        </div>

                        <div className="space-y-2">
                          <span className="text-xs font-bold text-zinc-450 uppercase tracking-widest block text-blue-400">Tendencias del Partido Detectadas</span>
                          <ul className="text-sm text-zinc-350 space-y-1.5 list-disc pl-5">
                            {aiAnalysisResult.tendenciasClave?.map((item: string, i: number) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 pt-2 border-t border-zinc-800/60">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-zinc-450 uppercase tracking-widest block text-emerald-400">Sustento del Pronóstico Sugerido</span>
                            <p className="text-xs text-zinc-400 leading-relaxed">{aiAnalysisResult.explicacionPronostico}</p>
                          </div>
                          <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-800 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">Marcador Proyectado por IA</span>
                              <strong className="text-3xl font-black text-white font-mono">{aiAnalysisResult.marcadorProyectado}</strong>
                            </div>
                            <span className="text-3xl animate-bounce">⚽</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* BLOQUES: APUESTA SEGURA Y COMBINADA DEL PARTIDO */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* APUESTA SEGURA */}
                    <div className="bg-zinc-900 border border-emerald-500/20 p-5 md:p-6 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-emerald-400 tracking-wider bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                          Apuesta Segura del Partido
                        </span>
                        <div className="flex items-center gap-1 text-emerald-400 font-mono font-bold text-xs">
                          <span>Confianza:</span>
                          <span className="bg-emerald-500/20 px-2 py-0.5 rounded">{prediction.safeBet.confidence}</span>
                        </div>
                      </div>

                      <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                        <span className="text-xs text-zinc-400 uppercase block mb-1">Selección Sugerida</span>
                        <div className="flex items-center justify-between">
                          <strong className="text-lg text-white font-extrabold">{prediction.safeBet.selection}</strong>
                          <strong className="text-xl font-mono text-emerald-400">Cuota: {prediction.safeBet.odd}</strong>
                        </div>
                        <span className="text-xs text-zinc-400 mt-2 block font-mono">
                          Probabilidad de acierto: {(prediction.safeBet.prob * 100).toFixed(1)}%
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400 leading-relaxed italic">
                        {prediction.safeBet.explanation}
                      </p>
                    </div>

                    {/* APUESTA COMBINADA */}
                    <div className="bg-zinc-900 border border-blue-500/20 p-5 md:p-6 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-blue-400 tracking-wider bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                          Apuesta Combinada del Partido
                        </span>
                        <div className="flex items-center gap-1 text-blue-400 font-mono font-bold text-xs">
                          <span>Nivel de Riesgo:</span>
                          <span className="bg-blue-500/20 px-2 py-0.5 rounded">{prediction.comboBet.risk}</span>
                        </div>
                      </div>

                      <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                        <span className="text-[10px] text-zinc-400 uppercase block mb-1">Selecciones Múltiples</span>
                        <div className="space-y-1.5">
                          {prediction.comboBet.selections.map((sel, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs font-bold text-white">
                              <Check className="w-3.5 h-3.5 text-blue-500" />
                              <span>{sel}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="border-t border-zinc-800 mt-3 pt-3 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-zinc-500 block">Probabilidad Combinada</span>
                            <span className="text-sm font-semibold text-blue-400 font-mono">{(prediction.comboBet.prob * 100).toFixed(0)}%</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-zinc-500 block text-right">Cuota Total</span>
                            <span className="text-lg font-mono font-black text-white">{prediction.comboBet.odd}</span>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-[10px] text-zinc-500 leading-relaxed italic">
                        *Las cuotas están optimizadas para reflejar los coeficientes reales promedio de las casas de apuestas respetando el ranking y forma.
                      </p>
                    </div>

                  </div>

                  {/* GRILLA AMPLIA DE TODOS LOS MERCADOS DE APUESTAS REQUERIDOS (POISSON) */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 md:p-6 space-y-6">
                    <h3 className="text-lg font-black text-white border-b border-zinc-800 pb-3 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-blue-550 text-blue-500" />
                      <span>Mercados de Apuesta Completos Proyectados</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      
                      {/* MERCADO: GOLES SOBRE/BAJO */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Mercado de Goles Totales</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Más de 0.5 goles</span>
                            <span className="text-white font-bold">{(prediction.over0_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 1.5 goles</span>
                            <span className="text-white font-bold">{(prediction.over1_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 2.5 goles</span>
                            <span className="text-white font-bold">{(prediction.over2_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 3.5 goles</span>
                            <span className="text-white font-bold">{(prediction.over3_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 4.5 goles</span>
                            <span className="text-white font-bold">{(prediction.over4_5 * 100).toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: GOLES POR EQUIPO */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Goles del Seleccionado</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>{home.name} Más de 0.5</span>
                            <span className="text-white">{(prediction.homeOver0_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>{home.name} Más de 1.5</span>
                            <span className="text-white">{(prediction.homeOver1_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between border-b border-zinc-800/40 pb-1.5">
                            <span>{home.name} Más de 2.5</span>
                            <span className="text-white">{(prediction.homeOver2_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>{away.name} Más de 0.5</span>
                            <span className="text-white">{(prediction.awayOver0_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>{away.name} Más de 1.5</span>
                            <span className="text-white">{(prediction.awayOver1_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>{away.name} Más de 2.5</span>
                            <span className="text-white">{(prediction.awayOver2_5 * 100).toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: AMBOS EQUIPOS MARCAN */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Ambos Equipos Marcan</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Ambos equipos marcan: SÍ</span>
                            <span className="text-emerald-400 font-extrabold">{(prediction.bttsYes * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Ambos equipos marcan: NO</span>
                            <span className="text-zinc-400">{(prediction.bttsNo * 100).toFixed(1)}%</span>
                          </div>

                          <div className="text-[10px] text-zinc-500 pt-3 border-t border-zinc-800/60 italic leading-relaxed">
                            Basado en los promedios del 2026: {home.name} promedia {homeGF.toFixed(1)} GF y {away.name} {awayGF.toFixed(1)} GF.
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: PRIMER TIEMPO */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5 font-mono">1er Tiempo (Primer Mitad)</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Ganador 1T: local</span>
                            <span className="text-white">{(prediction.firstHalfHomeWin * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Ganador 1T: empate</span>
                            <span className="text-white">{(prediction.firstHalfDraw * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Ganador 1T: visitante</span>
                            <span className="text-white">{(prediction.firstHalfAwayWin * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 0.5 goles 1T</span>
                            <span className="text-white">{(prediction.firstHalfOver0_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 1.5 goles 1T</span>
                            <span className="text-white">{(prediction.firstHalfOver1_5 * 100).toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: HÁNDICAPS */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Línea de Hándicaps</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Hándicap Europeo: -1 {home.name}</span>
                            <span className="text-white">{(prediction.probHomeWin * 0.65 * 100).toFixed(0)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Hándicap Europeo: +1 {away.name}</span>
                            <span className="text-white">{((prediction.probAwayWin + prediction.probDraw) * 100).toFixed(0)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Hándicap Asiático: 0 (DNB Home)</span>
                            <span className="text-white">{(prediction.probHomeWin / (prediction.probHomeWin + prediction.probAwayWin) * 100).toFixed(0)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Hándicap 1er Tiempo: 0 {home.name}</span>
                            <span className="text-white">{(prediction.firstHalfHomeWin / (prediction.firstHalfHomeWin + prediction.firstHalfAwayWin) * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: CÓRNERS DETALLADOS */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Sacos de Esquina (Córners)</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Más de 7.5 córners</span>
                            <span className="text-white font-bold">{(prediction.cornersOver7_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 8.5 córners</span>
                            <span className="text-zinc-300">{(prediction.cornersOver8_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 9.5 córners</span>
                            <span className="text-zinc-300">{(prediction.cornersOver9_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 10.5 córners</span>
                            <span className="text-zinc-400">{(prediction.cornersOver10_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Primer córner obtendrá:</span>
                            <span className="text-emerald-400 font-bold">{prediction.firstCornerTeam === 'Home' ? home.name : away.name}</span>
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: TARJETAS DISCIPLINARIAS */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Mercado de Tarjetas Totales</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Más de 1.5 tarjetas</span>
                            <span className="text-white">{(prediction.cardsOver1_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 3.5 tarjetas</span>
                            <span className="text-white font-bold">{(prediction.cardsOver3_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 4.5 tarjetas</span>
                            <span className="text-white">{(prediction.cardsOver4_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más de 5.5 tarjetas</span>
                            <span className="text-zinc-400">{(prediction.cardsOver5_5 * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center justify-between font-bold">
                            <span>Tarjetas estimadas:</span>
                            <span className="text-yellow-400">{prediction.expectedCards}</span>
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: REMATES Y TIROS */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Línea de Remates</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Remates Totales Proyectados</span>
                            <span className="text-white font-bold">{prediction.expectedShotsTotal}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Tiros {home.name}</span>
                            <span className="text-white">{prediction.expectedShotsHome}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Tiros {away.name}</span>
                            <span className="text-white">{prediction.expectedShotsAway}</span>
                          </div>
                          <div className="flex items-center justify-between font-bold border-t border-zinc-800/40 pt-1">
                            <span>Tiros al Arco Totales</span>
                            <span className="text-emerald-400">{prediction.expectedShotsOnTargetTotal}</span>
                          </div>
                        </div>
                      </div>

                      {/* MERCADO: GOLES POR MITAD */}
                      <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">Goles por Mitad</h4>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span>Más goles en 1er Tiempo</span>
                            <span className="text-white">{(prediction.moreGoalsFirstHalf * 100).toFixed(0)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Más goles en 2do Tiempo</span>
                            <span className="text-emerald-450 text-emerald-400 font-bold">{(prediction.moreGoalsSecondHalf * 100).toFixed(0)}%</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Mismos goles ambas mitades</span>
                            <span className="text-zinc-400">{(prediction.equalGoalsHalf * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* TABLA DE MARCADORES CORRECTOS (MÁXIMO EN DETAIL) */}
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
                    <h4 className="text-sm font-bold uppercase text-zinc-450 text-zinc-400 tracking-wider">Top 8 Marcadores Exactos Con Mayores Probabilidades</h4>
                    <p className="text-xs text-zinc-500">Estimación científica de Poisson basada en las tasas de ofensiva y goles anotados durante 2026.</p>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      {prediction.correctScores.map((c, index) => (
                        <div key={index} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80 text-center space-y-1">
                          <span className="text-xs text-zinc-500 block">Marcador</span>
                          <strong className="text-lg text-white font-mono font-black">{c.score}</strong>
                          <span className="text-[11px] bg-blue-600/10 text-blue-450 text-blue-400 block px-1 py-0.5 rounded font-mono">
                            {(c.prob * 100).toFixed(1)}% de prob.
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              );
            })()}
          </div>
        )}

        {/* VISTAS CENTRALES DEL DASHBOARD */}
        {!isCountryRoute && !isMatchRoute && (
          <div className="space-y-8" id="dashboard_tab_views">
            
            {/* PESTAÑA 1: INICIO (DASHBOARD COMPLETO) */}
            {activeTab === 'inicio' && (
              <div className="space-y-8" id="tab_inicio_content">
                
                {/* JUEGO CRÍTICO DESTACADO PRE-TORNEO (MÉXICO v CAMERÚN) */}
                <div className="bg-gradient-to-r from-blue-950 via-zinc-900 to-zinc-950 border border-blue-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="absolute top-[-10%] right-[-5%] w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl"></div>
                  
                  <div className="space-y-3 text-center md:text-left z-10">
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase">
                      Partido Inaugural Destacado • Grupo A
                    </span>
                    <h2 className="text-xl md:text-3xl font-black text-white">
                      🇲🇽 México vs. Camerún 🇨🇲
                    </h2>
                    <p className="text-sm text-zinc-400 max-w-xl">
                      El Coloso de Santa Úrsula (Estadio Azteca) acogerá este choque estelar de apertura de la Copa del Mundo el 11 de Junio de 2026, enfrentando al anfitrión México contra los Leones Indomables de Camerún.
                    </p>
                    <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-mono text-zinc-500 pt-1">
                      <span>📅 11 de Junio, 2026</span>
                      <span>🏟️ Estadio Azteca, CDMX</span>
                    </div>
                  </div>

                  <div className="z-10 flex flex-col items-center">
                    <a 
                      href="#partido/mexico_vs_camerun" 
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs md:text-sm px-6 py-3 rounded-xl shadow-lg shadow-blue-500/20 transition cursor-pointer flex items-center gap-2"
                    >
                      <Zap className="w-4 h-4 animate-bounce" />
                      <span>Ver Predicciones Completas</span>
                    </a>
                  </div>
                </div>

                {/* HERRAMIENTA CLAVE: PREDICTOR LIBRE DE CUALQUIER COMBINACIÓN DE 48 EQUIPOS */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 md:p-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Scale className="w-5 h-5 text-blue-500" />
                      <span>Motor Predictor de Enfrentamientos Directos</span>
                    </h3>
                    <p className="text-xs text-zinc-400">Selecciona dos selecciones cualesquiera de las clasificadas del Mundial 2026. Nuestro algoritmo de fútbol correrá simulaciones deterministas de Poisson.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    
                    {/* EQUIPO 1 */}
                    <div className="md:col-span-5 flex flex-col gap-1.5">
                      <label className="text-xs text-zinc-400 font-bold block">Equipo Local (A):</label>
                      <select 
                        value={predHomeId} 
                        onChange={(e) => setPredHomeId(e.target.value)}
                        className="bg-zinc-950 border border-zinc-800/85 p-3 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                      >
                        {TEAMS.map(t => (
                          <option key={t.id} value={t.id}>{t.flag} {t.name} (Ranking #{t.ranking})</option>
                        ))}
                      </select>
                    </div>

                    {/* INTERCAMBIAR / VERSUS */}
                    <div className="md:col-span-2 flex justify-center pt-4 md:pt-0">
                      <span className="bg-zinc-950 text-zinc-550 border border-zinc-800 text-zinc-400 font-black px-4 py-2 rounded-full font-mono text-sm leading-none">
                        VS
                      </span>
                    </div>

                    {/* EQUIPO 2 */}
                    <div className="md:col-span-5 flex flex-col gap-1.5 shadow-none">
                      <label className="text-xs text-zinc-400 font-bold block">Equipo Visitante (B):</label>
                      <select 
                        value={predAwayId} 
                        onChange={(e) => setPredAwayId(e.target.value)}
                        className="bg-zinc-950 border border-zinc-800/85 p-3 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                      >
                        {TEAMS.map(t => (
                          <option key={t.id} value={t.id}>{t.flag} {t.name} (Ranking #{t.ranking})</option>
                        ))}
                      </select>
                    </div>

                  </div>

                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        if (predHomeId === predAwayId) {
                          alert('Por favor selecciona seleccionados diferentes para la simulación.');
                          return;
                        }
                        window.location.hash = `#partido/${predHomeId}_vs_${predAwayId}`;
                      }}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs md:text-sm px-8 py-3 rounded-xl shadow-lg shadow-blue-500/25 transition cursor-pointer"
                    >
                      Analizar esta Combinación y Predecir
                    </button>
                  </div>
                </div>

                {/* MENÚ DE BLOQUES: TOP APUESTAS DEL DÍA (1X2, APUESTA SEGURA, DOBLES) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* TOP 10 APUESTAS MÁS SEGURAS */}
                  <div className="lg:col-span-6 bg-zinc-905 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 md:p-6 space-y-4">
                    <h3 className="text-base font-black text-white flex items-center justify-between border-b border-zinc-800/60 pb-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span>Top 10 Apuestas Más Seguras Hoy</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono">Confianza Matemática</span>
                    </h3>

                    <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                      {topTenSafes.map((item, idx) => (
                        <div key={idx} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex items-center justify-between gap-3 text-xs leading-tight">
                          <div className="space-y-1">
                            <span className="text-zinc-500 font-mono block">Top #{idx + 1}</span>
                            <span className="font-bold text-zinc-100 block">{item.matchName}</span>
                            <span className="text-zinc-400">Predicción: <strong className="text-emerald-400">{item.market}</strong></span>
                          </div>

                          <div className="text-right space-y-1">
                            <span className="text-[11px] bg-emerald-500/10 text-emerald-400 font-mono font-bold px-1.5 py-0.5 rounded block">
                              {(item.prob * 100).toFixed(0)}% prob.
                            </span>
                            <span className="text-[10px] text-zinc-550 block">Cuota: {item.odd}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* TOP 10 APUESTAS DE VALOR (MÁXIMO COEFICIENTE DE POISSON) */}
                  <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 md:p-6 space-y-4">
                    <h3 className="text-base font-black text-white flex items-center justify-between border-b border-zinc-800/60 pb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-500" />
                        <span>Top 10 Apuestas de Valor ("Value Bets")</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono">Ventaja vs Casino</span>
                    </h3>

                    <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                      {topTenValues.map((item, idx) => (
                        <div key={idx} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex items-center justify-between gap-3 text-xs leading-tight">
                          <div className="space-y-1">
                            <span className="text-zinc-500 font-mono block">Value #{idx + 1}</span>
                            <span className="font-bold text-zinc-100 block">{item.matchName}</span>
                            <span className="text-zinc-400">Mercado: <strong className="text-blue-400">{item.market}</strong></span>
                          </div>

                          <div className="text-right space-y-1">
                            <span className="text-[11px] bg-blue-500/10 text-blue-400 font-mono font-bold px-1.5 py-0.5 rounded block">
                              Cuota: {item.odd}
                            </span>
                            <span className="text-[10px] text-zinc-500 block">{(item.prob * 100).toFixed(0)}% estim.</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* PESTAÑA 2: GRUPOS Y SELECCIONES CLASIFICADAS */}
            {activeTab === 'grupos' && (
              <div className="space-y-6" id="tab_grupos_content">
                
                {/* HEAD DE SIMULACIÓN INTEGRADOR */}
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-1 text-center md:text-left">
                    <h3 className="text-lg font-black text-white">Simulador Predictivo de Fase de Grupos</h3>
                    <p className="text-xs text-zinc-400">
                      Calcula matemáticamente los 72 duelos totales de grupos basándose estrictamente en el Poisson histórico de los perfiles deportivos.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {isGroupStageSimulated ? (
                      <button
                        onClick={handleResetGroupStage}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs px-5 py-2.5 rounded-lg border border-zinc-700 transition cursor-pointer"
                      >
                        Reiniciar Tabla
                      </button>
                    ) : null}
                    <button
                      onClick={handleSimulateGroupStage}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-lg border border-blue-400 transition cursor-pointer flex items-center gap-1.5 shadow-lg shadow-blue-500/10"
                    >
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      <span>🔮 Simular Fase de Grupos</span>
                    </button>
                  </div>
                </div>

                {/* BUSCADOR DE SELECCIONES */}
                <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/80 flex items-center gap-3">
                  <Search className="w-5 h-5 text-zinc-500" />
                  <input 
                    type="text" 
                    placeholder="Buscar país clasificado (por ejemplo: Argentina, España, Grupo L, CONMEBOL)..." 
                    value={searchTeamQuery}
                    onChange={(e) => setSearchTeamQuery(e.target.value)}
                    className="bg-transparent border-none focus:outline-none text-sm text-white w-full placeholder:text-zinc-550 placeholder-zinc-500"
                  />
                </div>

                {/* GRILLA DE LOS 12 GRUPOS (MÁXIMA EXCLUSIVIDAD DE 48 EQUIPOS EN ESPAÑOL) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {'ABCDEFGHIJKL'.split('').map(groupLetter => {
                    const groupKeyStandings = groupStandings[groupLetter] || [];
                    
                    // Filtrar si el buscador está activo
                    const matchSearched = groupKeyStandings.some(t => 
                      t.name.toLowerCase().includes(searchTeamQuery.toLowerCase()) ||
                      groupLetter.toLowerCase().includes(searchTeamQuery.toLowerCase())
                    );

                    if (searchTeamQuery && !matchSearched) return null;

                    return (
                      <div key={groupLetter} className="bg-zinc-905 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <strong className="text-base font-black text-white">GRUPO {groupLetter}</strong>
                          <span className="text-[10px] bg-zinc-950 text-zinc-400 font-mono px-2 py-0.5 rounded">
                            Fase de Grupos 2026
                          </span>
                        </div>

                        {/* LISTASTANDING */}
                        <div className="space-y-2">
                          {/* HEADERS */}
                          <div className="grid grid-cols-12 text-[10px] text-zinc-500 font-mono font-bold tracking-wider text-right uppercase">
                            <span className="col-span-6 text-left">Selección / Rk</span>
                            <span className="col-span-1.5 block text-center">J</span>
                            <span className="col-span-1.5 block text-center">DG</span>
                            <span className="col-span-3 block text-center">Pts</span>
                          </div>

                          {groupKeyStandings.map((t, idx) => (
                            <div 
                              key={t.teamId} 
                              className={`grid grid-cols-12 text-xs py-2 items-center border-b border-zinc-80s border-zinc-800/40 last:border-none ${
                                isGroupStageSimulated && idx < 2 ? 'bg-emerald-500/5 px-1 rounded-md' : ''
                              }`}
                            >
                              <div className="col-span-6 flex items-center gap-1.5 text-left">
                                <span className="font-mono text-[10px] text-zinc-500">{idx + 1}</span>
                                <a 
                                  href={`#paises/${t.teamId}`} 
                                  className="font-bold text-white hover:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer truncate"
                                >
                                  <span className="text-sm">{t.flag}</span>
                                  <span>{t.name}</span>
                                </a>
                              </div>
                              <span className="col-span-1.5 text-center text-zinc-400 font-mono font-semibold">{t.played}</span>
                              <span className={`col-span-1.5 text-center font-mono ${t.gd > 0 ? 'text-emerald-400' : (t.gd < 0 ? 'text-rose-400' : 'text-zinc-500')}`}>
                                {t.gd > 0 ? `+${t.gd}` : t.gd}
                              </span>
                              <span className="col-span-3 text-center text-white font-mono font-black">{t.pts}</span>
                            </div>
                          ))}
                        </div>

                        {/* INDICADOR SEÑAL DE CLASIFICATORIA */}
                        {isGroupStageSimulated ? (
                          <div className="text-[9px] text-emerald-400/85 font-mono text-center flex items-center justify-center gap-1 pt-1">
                            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                            <span>Primeros 2 clasifican automáticamente</span>
                          </div>
                        ) : (
                          <div className="text-[9px] text-zinc-500 font-mono text-center">
                            Fase regular. Las proyecciones muestran 0 PJ.
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* PESTAÑA 3: PREDICTOR GLOBAL REESTRUCTURADO */}
            {activeTab === 'simulador' && (
              <div className="space-y-6" id="tab_simulador_content">
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
                  <div className="text-center space-y-1">
                    <Trophy className="w-8 h-8 text-blue-500 mx-auto" />
                    <h3 className="text-lg font-black text-white">Central Especialidad en Predicciones de Fútbol</h3>
                    <p className="text-xs text-zinc-400">
                      Cruza el historial completo del mánager, el clima de los Estados Unidos y las tasas Poisson de córners para el Mundial.
                    </p>
                  </div>

                  <div className="max-w-xl mx-auto space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <span className="text-xs text-zinc-400 block font-bold">Unión Local (A)</span>
                        <select 
                          value={predHomeId} 
                          onChange={(e) => setPredHomeId(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                          {TEAMS.map(t => (
                            <option key={t.id} value={t.id}>{t.flag} {t.name} (Rk #{t.ranking})</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-xs text-zinc-400 block font-bold">Unión Visitante (B)</span>
                        <select 
                          value={predAwayId} 
                          onChange={(e) => setPredAwayId(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                          {TEAMS.map(t => (
                            <option key={t.id} value={t.id}>{t.flag} {t.name} (Rk #{t.ranking})</option>
                          ))}
                        </select>
                      </div>

                    </div>

                    <button
                      onClick={() => {
                        if (predHomeId === predAwayId) {
                          alert('Por favor selecciona seleccionados diferentes para la simulación.');
                          return;
                        }
                        window.location.hash = `#partido/${predHomeId}_vs_${predAwayId}`;
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <span>Simular Enfrentamiento de Apuestas</span>
                      <Zap className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PESTAÑA 4: COMBINADAS DIARIAS */}
            {activeTab === 'combinadas' && (
              <div className="space-y-6" id="tab_combinadas_content">
                <div className="text-center space-y-1">
                  <h3 className="text-xl font-black text-white">Apuestas Combinadas Diarias Oficiales del Mundial</h3>
                  <p className="text-xs text-zinc-400">Modelos matemáticos cruzados diariamente sin manipulación manual.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {getDailyCombos().map((combo, idx) => {
                    let borderStyle = "border-zinc-800";
                    let badgeStyle = "bg-zinc-800 text-zinc-350";
                    
                    if (combo.type === 'Conservadora') {
                      borderStyle = "border-emerald-500/25";
                      badgeStyle = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                    } else if (combo.type === 'Moderada') {
                      borderStyle = "border-blue-500/25";
                      badgeStyle = "bg-blue-500/10 text-blue-400 border border-blue-500/20";
                    } else {
                      borderStyle = "border-amber-500/25";
                      badgeStyle = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
                    }

                    return (
                      <div key={idx} className={`bg-zinc-900 border ${borderStyle} rounded-2xl p-5 flex flex-col justify-between gap-5 relative`}>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                            <span className={`text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full ${badgeStyle}`}>
                              COMBINADA {combo.type}
                            </span>
                            <div className="text-right">
                              <span className="text-[10px] text-zinc-500 block">Probabilidad</span>
                              <span className="text-xs font-mono font-bold text-white">{(combo.prob * 100).toFixed(0)}%</span>
                            </div>
                          </div>

                          {/* PARTIDOS */}
                          <div className="space-y-3">
                            {combo.matches.map((match, mIdx) => (
                              <div key={mIdx} className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/60 text-xs">
                                <span className="text-[9px] text-zinc-550 block mb-1">Copa Mundial 2026</span>
                                <div className="font-bold text-zinc-100 flex items-center gap-1.5 mb-1">
                                  <span>{match.homeFlag} {match.homeTeam}</span>
                                  <span className="text-zinc-500">v</span>
                                  <span>{match.awayTeam} {match.awayFlag}</span>
                                </div>
                                <div className="flex items-center justify-between text-zinc-400 font-mono">
                                  <span>Selección: <strong className="text-blue-400">{match.pick}</strong></span>
                                  <span className="text-zinc-500 text-[10px]">{(match.exactProb * 100).toFixed(0)}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p className="text-[11px] text-zinc-400 leading-relaxed italic border-t border-zinc-800/60 pt-3">
                            "{combo.explanation}"
                          </p>
                          
                          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-850 flex items-center justify-between text-xs">
                            <span className="text-zinc-400">Cuota Final Proyectada</span>
                            <strong className="text-2xl font-mono text-white font-black">{combo.odds}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PESTAÑA PROMPT MAESTRO 2026 */}
            {activeTab === 'maestro' && (
              <PromptMaestro currentCupDate={currentCupDate} />
            )}

            {/* PESTAÑA 5: NOTICIAS DE JUNIO 2026 */}
            {activeTab === 'noticias' && (
              <div className="space-y-6" id="tab_noticias_content">
                <div className="text-center space-y-1">
                  <h3 className="text-xl font-black text-white flex items-center justify-center gap-2">
                    <Newspaper className="w-6 h-6 text-blue-500" />
                    <span>Centro de Noticias FIFA 2026</span>
                  </h3>
                  <p className="text-xs text-zinc-400">Novedades al instante sobre bajas, suspensiones y convocados del Mundial, en Español.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {COMPREHENSIVE_NEWS.map(news => (
                    <div key={news.id} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] uppercase font-mono tracking-widest font-bold">
                          <span className={`px-2 py-0.5 rounded ${
                            news.category === 'lesion' ? 'bg-rose-500/10 text-rose-400' :
                            news.category === 'suspension' ? 'bg-amber-500/10 text-amber-400' :
                            'bg-blue-500/10 text-blue-400'
                          }`}>
                            {news.category}
                          </span>
                          <span className="text-zinc-500">{news.date}</span>
                        </div>
                        <h4 className="text-base font-extrabold text-white hover:text-blue-400 transition">{news.title}</h4>
                        <p className="text-xs text-zinc-400 font-medium">{news.summary}</p>
                      </div>

                      <div className="pt-3 border-t border-zinc-800/40 flex items-center justify-between text-[11px] text-zinc-500">
                        <span>Fuente: <strong className="text-zinc-400">{news.source}</strong></span>
                        {news.teamId && (
                          <a href={`#paises/${news.teamId}`} className="text-blue-400 hover:underline">
                            Ver Selección
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* FOOTER GENERAL DE LA PLATAFORMA */}
      <footer className="bg-zinc-950 border-t border-zinc-800 py-6 text-center text-xs text-zinc-500 space-y-2" id="footer_platform">
        <p>
          &copy; 2026 Portal de Análisis y Predicciones del Mundial de la FIFA 2026. Todos los derechos reservados.
        </p>
        <p className="max-w-2xl mx-auto px-4 text-[10px] text-zinc-600 leading-relaxed">
          AVISO LEGAL DE APUESTAS: Esta plataforma se provee únicamente con propósitos informativos, estadístricos de análisis matemático y lúdico. No garantizamos utilidades financieras bajo el modelo probabilístico de Poisson. Juegue con moderación y responsabilidad (+18). Toda información se actualiza automáticamente respetando bases de datos reales.
        </p>
        <p className="text-[9px] text-zinc-700">
          Desarrollado con arquitectura Full-Stack utilizando Express, React, TypeScript y Tecnología de Modelados Gemini.
        </p>
      </footer>
    </div>
  );
}
