import { PILLARS } from '../theme/tokens';
import type { Item } from '../types';

/**
 * Filter out synthetic Mind Map / Star Map container nodes
 * (e.g. 'Notion Workspace', 'RELATIONAL Hub', 'SPIRITUAL Hub', etc.)
 * so the Force Graph maintains its pure, clean 5-Pillar topology.
 */
function isSyntheticContainer(item: Item): boolean {
  const t = (item.title || '').trim();
  if (t === 'Notion Workspace' || t === 'root-notion-star') return true;
  if (/^(RELATIONAL|SPIRITUAL|MENTAL|PHYSICAL|FINANCIAL)\s+Hub$/i.test(t)) return true;
  if (item.tags?.includes('mindmap') && [
    'Knowledge Base', 'Personal Organization', 'Professional Use',
    'Collaborative Work', 'Creative Writing', 'Academic Purpose',
    'SKILLS', 'SOCIAL', 'LIFESTYLE & BODY', 'WORLD'
  ].includes(t)) {
    return true;
  }
  return false;
}

export function generateMindMapData(items: Item[], showPrivate: boolean) {
  const nodes: any[] = [];
  const links: any[] = [];

  // Filter out deleted, archived, private (if hidden), and synthetic container hubs
  const validItems = items.filter(i => 
    !i.deletedAt && 
    !i.isArchived && 
    (showPrivate || !i.isPrivate) &&
    !isSyntheticContainer(i)
  );
  const validById = new Map<string, Item>(validItems.map(i => [i.id, i]));
  const pillarIdSet = new Set<string>(PILLARS.map(p => p.id));

  // Central Root Node
  nodes.push({ 
    id: 'ROOT', 
    title: 'Sankalp', 
    isRoot: true, 
    group: 'root',
    type: 'root',
    color: '#2E7D5B'
  });

  // 5 Strategic Pillars
  PILLARS.forEach(p => {
    const pillarCount = validItems.filter(i => i.pillar === p.id).length;
    nodes.push({ 
      id: `pillar-${p.id}`, 
      title: p.name, 
      subtitle: p.subtitle,
      color: p.color, 
      isPillar: true, 
      group: p.id,
      count: pillarCount
    });
    links.push({ source: 'ROOT', target: `pillar-${p.id}`, type: 'hierarchy' });
  });

  validItems.forEach(item => {
    const isKnownPillar = item.pillar && pillarIdSet.has(item.pillar);
    const pillarObj = isKnownPillar ? PILLARS.find(p => p.id === item.pillar) : undefined;
    const pColor = pillarObj?.color || (item.type === 'task' ? '#10b981' : '#8b5cf6');

    nodes.push({ 
      id: item.id, 
      title: item.title || 'Untitled', 
      color: pColor,
      pillar: item.pillar,
      pillarName: pillarObj ? pillarObj.name : 'Inbox / General',
      itemType: item.type || 'note',
      status: item.status,
      date: new Date(item.createdAt).toLocaleDateString(),
      original: item,
      group: isKnownPillar ? item.pillar : 'inbox'
    });
    
    // Strict Tree Hierarchy: Each node has strictly ONE canonical link (never link twice)
    if (item.projectId && validById.has(item.projectId)) {
      links.push({ source: item.projectId, target: item.id, type: 'hierarchy' });
    } else if (item.goalId && validById.has(item.goalId)) {
      links.push({ source: item.goalId, target: item.id, type: 'hierarchy' });
    } else if (isKnownPillar) {
      links.push({ source: `pillar-${item.pillar}`, target: item.id, type: 'hierarchy' });
    } else {
      links.push({ source: 'ROOT', target: item.id, type: 'hierarchy' });
    }
  });

  // Semantic cross-module connections via explicit item.links & [[Wiki Links]]
  const byTitleLower = new Map<string, Item>();
  for (const item of validItems) {
    const key = (item.title || '').trim().toLowerCase();
    if (key && !byTitleLower.has(key)) byTitleLower.set(key, item);
  }
  const seenSemanticPairs = new Set<string>();

  for (const item of validItems) {
    if (Array.isArray(item.links)) {
      for (const targetId of item.links) {
        if (!targetId || targetId === item.id || !validById.has(targetId)) continue;
        const pairKey = [item.id, targetId].sort().join('::');
        if (seenSemanticPairs.has(pairKey)) continue;
        seenSemanticPairs.add(pairKey);
        links.push({ source: item.id, target: targetId, type: 'semantic', label: 'Connected' });
      }
    }

    if (item.body && item.body.includes('[[')) {
      const matches = item.body.matchAll(/\[\[([^\]]+)\]\]/g);
      for (const m of matches) {
        const target = byTitleLower.get(m[1].trim().toLowerCase());
        if (!target || target.id === item.id) continue;
        const pairKey = [item.id, target.id].sort().join('::');
        if (seenSemanticPairs.has(pairKey)) continue;
        seenSemanticPairs.add(pairKey);
        links.push({ source: item.id, target: target.id, type: 'semantic', label: `[[${target.title}]]` });
      }
    }
  }

  // Strict link safety: Guarantee both source and target exist in nodes to prevent D3 crashes
  const nodeIds = new Set(nodes.map(n => n.id));
  const safeLinks = links.filter(l => nodeIds.has(l.source) && nodeIds.has(l.target));

  return { nodes, links: safeLinks };
}
