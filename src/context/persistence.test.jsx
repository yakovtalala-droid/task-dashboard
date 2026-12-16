import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { TaskProvider, useTaskContext } from './TaskContext';
import { TagProvider, useTagContext } from './TagContext';
import { ListProvider, useListContext } from './ListContext';
import { STORAGE_PREFIX } from '../common/hooks/usePersistentState';

let api;

function Probe() {
  const task = useTaskContext();
  const tag = useTagContext();
  const list = useListContext();
  api = { ...task, ...tag, ...list };
  return (
    <div>
      <ul data-testid="tasks">{task.tasks.map(t => <li key={t.id}>{t.title}</li>)}</ul>
      <ul data-testid="tags">{tag.tags.map(t => <li key={t}>{t}</li>)}</ul>
      <ul data-testid="lists">{list.taskLists.map(l => <li key={l.id}>{l.title}</li>)}</ul>
    </div>
  );
}

const renderApp = () =>
  render(
    <TaskProvider>
      <TagProvider>
        <ListProvider>
          <Probe />
        </ListProvider>
      </TagProvider>
    </TaskProvider>
  );

describe('Data persistence across reloads', () => {
  test('tasks, tags and lists survive an unmount and remount', () => {
    const first = renderApp();
    act(() => { api.addTask({ title: 'Buy milk', isCompleted: false, tags: ['errands'] }); });
    act(() => { api.addTag('home'); });
    let newList;
    act(() => { newList = api.addTaskList(); });
    act(() => { api.updateTaskList(newList.id, { title: 'Errands' }); });
    first.unmount();

    renderApp();
    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(screen.getByText('errands')).toBeInTheDocument();
    expect(screen.getByText('home')).toBeInTheDocument();
    expect(screen.getByText('Errands')).toBeInTheDocument();
  });

  test('completing and deleting tasks is saved too', () => {
    const first = renderApp();
    let keep, drop;
    act(() => { keep = api.addTask({ title: 'Keep me', isCompleted: false, tags: [] }); });
    act(() => { drop = api.addTask({ title: 'Drop me', isCompleted: false, tags: [] }); });
    act(() => { api.toggleTask(keep.id); });
    act(() => { api.deleteTask(drop.id); });
    first.unmount();

    renderApp();
    expect(screen.queryByText('Drop me')).not.toBeInTheDocument();
    expect(api.tasks).toEqual([expect.objectContaining({ title: 'Keep me', isCompleted: true })]);
  });

  test('new tasks get ids that do not clash with saved tasks', () => {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}tasks`,
      JSON.stringify([{ id: 41, title: 'Old', isCompleted: false, tags: [] }])
    );
    renderApp();
    let created;
    act(() => { created = api.addTask({ title: 'New', isCompleted: false, tags: [] }); });
    expect(created.id).toBe(42);
  });

  test('an empty saved list collection falls back to the default list', () => {
    window.localStorage.setItem(`${STORAGE_PREFIX}lists`, '[]');
    renderApp();
    expect(screen.getByText('All Tasks')).toBeInTheDocument();
  });
});
