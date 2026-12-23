import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

const Context = createContext(null);
export const useScene = () => useContext(Context);

/**
 * Owns the one 3D canvas behind the page. Three.js draws outside React:
 * React passes choices in through `live`, and gets hovered skills back.
 */
export function SceneProvider({ children }) {
  const { state, set } = usePortfolio();
  const canvas = useRef(null), scene = useRef(null), stages = useRef(new Set());
  const live = useRef({});                                 // what the models read each frame
  const [failed, setFailed] = useState(false);

  // Pass every choice on to the scene.
  useEffect(() => {
    Object.assign(live.current, { route: state.route, mode: state.mode, group: state.group, floor: state.modelSkill || state.textSkill });
    scene.current?.setMotion(state.motion);
    scene.current?.redraw();
  }, [state]);

  // Load Three.js after the text is on screen. Without WebGL, show text only.
  const motion = useRef(state.motion);
  motion.current = state.motion;
  useEffect(() => {
    let gone = false;
    import('./scene.js').then(({ createScene }) => {
      if (gone) return;
      scene.current = createScene(canvas.current, live.current, skill => set('modelSkill', skill));
      scene.current.setMotion(motion.current);
      stages.current.forEach(s => scene.current.add(s));
    }).catch(e => { console.warn('3D is not available:', e); if (!gone) setFailed(true); });
    return () => { gone = true; scene.current?.dispose(); scene.current = null; };
    // `set` only wraps dispatch, which never changes.
  }, []);

  const addStage = useCallback(stage => {
    stages.current.add(stage);
    scene.current?.add(stage);
    return () => { stages.current.delete(stage); scene.current?.remove(stage); };
  }, []);
  const value = useMemo(() => ({ addStage }), [addStage]);

  return (
    <Context.Provider value={value}>
      <div className={failed ? 'page no3d' : 'page'}>
        <canvas id="scene" ref={canvas} aria-hidden="true" />
        {children}
      </div>
    </Context.Provider>
  );
}
