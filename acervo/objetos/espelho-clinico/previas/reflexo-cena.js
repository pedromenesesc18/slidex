// Prova do reflexo real: espelho atrás do 36, orientado pela bissetriz câmera × dente, cabo para baixo e para fora.
Slidex.scene('reflexo', (api) => {
  const { THREE, scene, camera } = api; const AC = window.SlidexAcervo;
  const q = new URLSearchParams(location.search);
  camera.fov = 24; camera.near = 5; camera.far = 3000; camera.updateProjectionMatrix();
  const render = AC.render.instalar(api, { dof: { foco: 100, abertura: 0.00006, maxblur: 0.004 } });
  const luz = AC.luz.estudio(api, { tema: 'escuro', sombras: render.preset.sombras, raio: 26 });
  const dente = AC.objetos['dente-36'].criar(THREE, { qualidade: render.preset.malha, sincrono: true });
  dente.pose('inteiro', { instantaneo: true }); dente.estado.velGiro = 0; dente.estado.giro = Number(q.get('giroDente') || 0.5);
  scene.add(dente.grupo);
  const esp = AC.objetos['espelho-clinico'].criar(THREE, { qualidade: render.preset.malha, reflexo: 'real', resolucaoReflexo: 2048 });
  if (esp.pose) esp.pose('inteiro', { instantaneo: true });
  if (esp.estado && 'velGiro' in esp.estado) { esp.estado.velGiro = 0; esp.estado.giro = 0; }
  if (esp.atualizar) esp.atualizar(0);
  scene.add(esp.grupo);

  // câmera: de frente para a vestibular, um pouco de cima
  const C = new THREE.Vector3(...(q.get('cam') || '-18,16,105').split(',').map(Number));
  const ALVO = new THREE.Vector3(...(q.get('alvo') || '9,1,-6').split(',').map(Number));
  camera.position.copy(C); camera.lookAt(ALVO);
  // espelho: centro do disco em D, atrás do dente e à direita; normal = bissetriz (câmera, lingual do dente)
  const D = new THREE.Vector3(...(q.get('disco') || '17,3,-22').split(',').map(Number));
  const T = new THREE.Vector3(...(q.get('mira') || '0,3,-4').split(',').map(Number));
  let disco = null; esp.grupo.traverse((o) => { if (o.isMesh && o.material && o.material.name === 'espelho-reflexo-real') disco = o; });
  if (!disco) throw new Error('disco do reflexo real não encontrado');
  const N = C.clone().sub(D).normalize().add(T.clone().sub(D).normalize()).normalize();
  const mundo = () => { esp.grupo.updateMatrixWorld(true); const p = new THREE.Vector3().setFromMatrixPosition(disco.matrixWorld); const n = new THREE.Vector3(0, 0, 1).applyMatrix4(new THREE.Matrix4().extractRotation(disco.matrixWorld)); return { p, n }; };
  let m = mundo();
  esp.grupo.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(m.n, N));
  // gira em torno de N até o cabo apontar para baixo e para fora (na projeção sobre o plano do disco)
  m = mundo();
  const cabo = new THREE.Vector3(); esp.ancoras.cabo.getWorldPosition(cabo);
  const proj = (v) => v.clone().sub(N.clone().multiplyScalar(v.dot(N))).normalize();
  const atual = proj(cabo.sub(m.p)); const quero = proj(new THREE.Vector3(...(q.get('caboDir') || '1,-1.4,0.3').split(',').map(Number)));
  let ang = Math.acos(Math.max(-1, Math.min(1, atual.dot(quero)))); if (atual.clone().cross(quero).dot(N) < 0) ang = -ang;
  esp.grupo.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(N, ang));
  m = mundo(); esp.grupo.position.add(D.clone().sub(m.p));
  luz.focar(dente.grupo, new THREE.Vector3(6, 0, -8));
  window.reflexoInfo = () => ({ renders: esp.reflexo ? esp.reflexo.renders : null, qualidade: render.qualidade, normal: N.toArray().map((x) => +x.toFixed(3)) });
  api.onFrame(() => { dente.atualizar(0); if (esp.atualizar) esp.atualizar(0); camera.position.copy(C); camera.lookAt(ALVO); luz.atualizar(); render.foco(C.distanceTo(ALVO)); });
});
