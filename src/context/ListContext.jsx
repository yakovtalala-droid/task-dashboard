import React, { createContext, useContext } from 'react';
import { DataHydrationService } from '../common/utils/DataHydrationService';
import { usePersistentState } from '../common/hooks/usePersistentState';

// Create the list context
const ListContext = createContext();

// Custom hook for using list context
export const useListContext = () => useContext(ListContext);

// List provider component
export const ListProvider = ({ children }) => {
  // Lists are saved to localStorage; on first visit, start from hydrated data if enabled
  const [taskLists, setTaskLists] = usePersistentState('lists', () => {
    return DataHydrationService.shouldHydrate() 
      ? DataHydrationService.getInitialTaskLists() 
      : [{ id: 'default', title: 'All Tasks', filters: [] }];
  }, (stored) => Array.isArray(stored) && stored.length > 0);

  const addTaskList = () => {
    const newList = {
      id: `list-${Date.now()}`,
      title: 'New List',
      filters: []
    };
    setTaskLists([...taskLists, newList]);
    return newList;
  };

  const updateTaskList = (id, updates) => {
    setTaskLists(
      taskLists.map(list => 
        list.id === id ? { ...list, ...updates } : list
      )
    );
  };

  const deleteTaskList = (id) => {
    // Don't allow deleting the default list
    if (id === 'default') return;
    setTaskLists(taskLists.filter(list => list.id !== id));
  };

  // Filter tasks according to the task list's filter configuration
  const getFilteredTasks = (filterConfig, tasks) => {
    if (!filterConfig || filterConfig.length === 0) {
      return tasks;
    }
    
    return tasks.filter(task => {
      // ALL filters must match (AND logic)
      return filterConfig.every(filter => {
        if (filter.type === 'tag') {
          return task.tags && task.tags.includes(filter.value);
        }
        if (filter.type === 'completed') {
          return task.isCompleted === filter.value;
        }
        return true;
      });
    });
  };

  return (
    <ListContext.Provider
      value={{
        taskLists,
        addTaskList,
        updateTaskList,
        deleteTaskList,
        getFilteredTasks
      }}
    >
      {children}
    </ListContext.Provider>
  );
};