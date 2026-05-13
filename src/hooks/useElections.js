import { useContext } from 'react';
import { ElectionContext } from '../context/ElectionContext';

const useElections = () => {
  const context = useContext(ElectionContext);
  if (!context) {
    throw new Error('useElections must be used within an ElectionProvider.');
  }
  return context;
};

export default useElections;
