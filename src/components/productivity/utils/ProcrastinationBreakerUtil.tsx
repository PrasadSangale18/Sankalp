import React from 'react';
import { FiveMinuteBreakersTab } from '../../canvas/FiveMinuteBreakersTab';
import { useStore } from '../../../store';
import { useToast } from '../../common/toastContext';

export const ProcrastinationBreakerUtil: React.FC = () => {
  const { addItem } = useStore();
  const { addToast } = useToast();

  const handleAddTask = async (title: string) => {
    try {
      await addItem({
        title,
        type: 'task',
        quadrant: 'do',
        pillar: 'mental',
        status: 'todo',
        microStarter: title
      });
      addToast('Task Created', `Added to Q1 Urgent Do: "${title}"`, 'success');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-2">
      <FiveMinuteBreakersTab 
        onAddTask={handleAddTask}
      />
    </div>
  );
};

export default ProcrastinationBreakerUtil;
