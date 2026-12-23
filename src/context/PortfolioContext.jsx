import { createContext, useContext, useMemo, useReducer } from 'react';

// Choices shared by the page and the 3D scene. State that only one component
// needs (an open menu, the prompt lab switches) stays in that component.
const initial = {
  motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  mode: 0,          // AI workflow tab: 0 build, 1 fix, 2 check
  route: 1,         // Spectro-AI: 0 local model, 1 GPT-4o, 2 human review
  group: -1,        // Skills: tower in focus, or -1 for all
  textSkill: null,  // Skills: [group, item] pointed at in the text
  modelSkill: null  // Skills: [group, item] pointed at in the 3D model
};

function reducer(state, action) {
  switch (action.type) {
    case 'toggleMotion': return { ...state, motion: !state.motion };
    case 'toggleGroup': return { ...state, group: state.group === action.value ? -1 : action.value };
    case 'set': return { ...state, [action.key]: action.value };
    default: throw new Error(`Unknown action: ${action.type}`);
  }
}

const Context = createContext(null);
export const usePortfolio = () => useContext(Context);

export function PortfolioProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const value = useMemo(() => ({
    state, dispatch, set: (key, val) => dispatch({ type: 'set', key, value: val })
  }), [state]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
