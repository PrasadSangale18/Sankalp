import { describe, it, expect } from 'vitest';
import {
  resolveSectionAndTaskView,
  getMobileBottomNavActiveTab,
  PATH_TO_SECTION,
  SECTION_TO_PATH,
} from './navigationState';

describe('navigationState', () => {
  it('highlights Home on initial dashboard load instead of Tasks or More', () => {
    expect(getMobileBottomNavActiveTab('tasks', 'dashboard', false)).toBe('home');
    expect(getMobileBottomNavActiveTab('dashboard', 'dashboard', false)).toBe('home');
  });

  it('routes Home taps to dashboard and Tasks taps to matrix', () => {
    const homeTarget = resolveSectionAndTaskView('tasks', 'matrix');
    expect(homeTarget).toEqual({ activeSection: 'tasks', taskViewMode: 'dashboard' });
    expect(getMobileBottomNavActiveTab(homeTarget.activeSection, homeTarget.taskViewMode)).toBe('home');

    const tasksTarget = resolveSectionAndTaskView('matrix', 'dashboard');
    expect(tasksTarget).toEqual({ activeSection: 'matrix', taskViewMode: 'matrix' });
    expect(getMobileBottomNavActiveTab(tasksTarget.activeSection, tasksTarget.taskViewMode)).toBe('tasks');
  });

  it('highlights Tasks for list, projects, and sheet task sub-views without highlighting Home or More', () => {
    expect(getMobileBottomNavActiveTab('tasks', 'matrix')).toBe('tasks');
    expect(getMobileBottomNavActiveTab('tasks', 'list')).toBe('tasks');
    expect(getMobileBottomNavActiveTab('tasks', 'projects')).toBe('tasks');
    expect(getMobileBottomNavActiveTab('tasks', 'sheet')).toBe('tasks');
    expect(getMobileBottomNavActiveTab('matrix', 'matrix')).toBe('tasks');
  });

  it('syncs taskViewMode on browser popstate transitions between / and /matrix', () => {
    const matrixSec = PATH_TO_SECTION['/matrix'];
    const matrixState = resolveSectionAndTaskView(matrixSec, 'dashboard');
    expect(matrixState).toEqual({ activeSection: 'matrix', taskViewMode: 'matrix' });

    const homeSec = PATH_TO_SECTION['/'];
    const backToHome = resolveSectionAndTaskView(homeSec, matrixState.taskViewMode);
    expect(backToHome).toEqual({ activeSection: 'tasks', taskViewMode: 'dashboard' });
    expect(SECTION_TO_PATH[backToHome.activeSection]).toBe('/');
    expect(SECTION_TO_PATH[matrixState.activeSection]).toBe('/matrix');
  });

  it('resolves Projects, List, Sheet, and Back-to-Matrix transitions consistently', () => {
    const projectsSubView = resolveSectionAndTaskView('tasks', 'dashboard', 'projects');
    expect(projectsSubView).toEqual({ activeSection: 'tasks', taskViewMode: 'projects' });
    expect(getMobileBottomNavActiveTab(projectsSubView.activeSection, projectsSubView.taskViewMode)).toBe('tasks');

    const sheetSubView = resolveSectionAndTaskView('tasks', 'list', 'sheet');
    expect(sheetSubView).toEqual({ activeSection: 'tasks', taskViewMode: 'sheet' });

    const backToMatrix = resolveSectionAndTaskView('matrix', 'sheet', 'matrix');
    expect(backToMatrix).toEqual({ activeSection: 'matrix', taskViewMode: 'matrix' });
    expect(getMobileBottomNavActiveTab(backToMatrix.activeSection, backToMatrix.taskViewMode)).toBe('tasks');

    const standaloneProjects = resolveSectionAndTaskView(PATH_TO_SECTION['/projects'], 'dashboard');
    expect(standaloneProjects).toEqual({ activeSection: 'projects', taskViewMode: 'dashboard' });
    expect(getMobileBottomNavActiveTab(standaloneProjects.activeSection, standaloneProjects.taskViewMode)).toBe('more');

    const directList = resolveSectionAndTaskView(PATH_TO_SECTION['/list'], 'dashboard');
    expect(directList).toEqual({ activeSection: 'tasks', taskViewMode: 'list' });
    expect(getMobileBottomNavActiveTab(directList.activeSection, directList.taskViewMode)).toBe('tasks');
  });

  it('maps secondary workspaces and open More sheet cleanly to the More tab', () => {
    expect(getMobileBottomNavActiveTab('focus', 'dashboard')).toBe('focus');
    expect(getMobileBottomNavActiveTab('notes', 'dashboard')).toBe('notes');
    expect(getMobileBottomNavActiveTab('mindmap', 'dashboard')).toBe('more');
    expect(getMobileBottomNavActiveTab('settings', 'dashboard')).toBe('more');
    expect(getMobileBottomNavActiveTab('tasks', 'dashboard', true)).toBe('more');
  });
});
