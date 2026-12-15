// Each note is frequency in Hz, onset, then ring time in seconds.
const cues={
  find:[[660,0,.24],[988,.08,.42]],
  combo:[[740,0,.2],[988,.07,.29],[1318,.14,.4]],
  miss:[[196,0,.15],[147,.08,.22]],
  hint:[[587,0,.42],[880,.12,.48],[587,.27,.25]],
  scene:[[523,0,.35],[659,.09,.38],[784,.18,.39],[1047,.27,.65]],
  win:[[523,0,.33],[659,.11,.38],[784,.22,.46],[1047,.33,.64],[1318,.56,.8],[1568,.56,.86]],
  lose:[[440,0,.34],[392,.17,.4],[330,.33,.48],[220,.53,.9]],
};
export function createSound() {
  let audio;
  function unlock() {
    if(!window.AudioContext) return;
    audio ??= new AudioContext();
    if(audio.state==='suspended') audio.resume();
  }
  function play(name) {
    if(!audio) return;
    const now=audio.currentTime;
    for(const [hz,offset,duration] of cues[name]) {
      const osc=audio.createOscillator(), envelope=audio.createGain(), start=now+offset;
      osc.type=name==='miss'?'triangle':'sine'; osc.frequency.value=hz;
      envelope.gain.setValueAtTime(0,start);
      envelope.gain.linearRampToValueAtTime(.085,start+.009);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
      osc.connect(envelope).connect(audio.destination);
      osc.start(start); osc.stop(start+duration);
    }
  }
  return {unlock,play};
}
