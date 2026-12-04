/* Szene mower (U17). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'mower', entity: 'lawn_mower.m', battery: 'sensor.m_b', name: 'Mähroboter' },
  states: [
    ['mäht', { 'lawn_mower.m': ['mowing'], 'sensor.m_b': ['64'] }],
    ['Station', { 'lawn_mower.m': ['docked'], 'sensor.m_b': ['100'] }],
    ['lädt', { 'lawn_mower.m': ['docked'], 'sensor.m_b': ['72'] }],
    ['Pause', { 'lawn_mower.m': ['paused'], 'sensor.m_b': ['58'] }],
    ['zurück', { 'lawn_mower.m': ['returning'], 'sensor.m_b': ['21'] }],
    ['Fehler', { 'lawn_mower.m': ['error'] }],
    ['offline', { 'lawn_mower.m': ['unavailable'] }],
  ],
});
