/**
 * IUPAC naming for organic molecules
 * Handles hydrocarbon naming with functional groups
 * Follows IUPAC rules for nomenclature
 */

import {
  type Molecule,
  type MoleculeAtom,
  type MoleculeBond,
  validateMoleculeValence,
  validateMoleculeCompletion,
} from './valenceValidator';

/**
 * Represents a node in the molecular graph
 */
interface GraphNode {
  atomId: string;
  symbol: string;
  neighbors: string[]; // connected atom IDs
  bondTypes: Record<string, 'single' | 'double' | 'triple'>; // atom ID -> bond type
}

/**
 * Information about the main chain
 */
interface ChainInfo {
  atomIds: string[];
  length: number;
}

/**
 * Information about a substituent (branch)
 */
interface Substituent {
  position: number; // position on main chain (1-indexed)
  name: string; // e.g., 'methyl', 'ethyl'
  count: number; // number of identical substituents at different positions
}

/**
 * Information about a functional group in the molecule
 */
interface FunctionalGroupInfo {
  type: 'alcohol' | 'aldehyde' | 'ketone' | 'carboxylic' | 'ester' | 'amine' | 'thiol' | 'none';
  position: number; // position on main chain (1-indexed), or 0 if not applicable
  atomId: string; // the atom representing the functional group
}

/**
 * Build an adjacency graph representation of the molecule
 */
function buildGraph(molecule: Molecule): Map<string, GraphNode> {
  const graph = new Map<string, GraphNode>();

  // Initialize all atoms
  for (const atom of molecule.atoms) {
    graph.set(atom.id, {
      atomId: atom.id,
      symbol: atom.symbol,
      neighbors: [],
      bondTypes: {},
    });
  }

  // Add bonds
  for (const bond of molecule.bonds) {
    const node1 = graph.get(bond.atomId1)!;
    const node2 = graph.get(bond.atomId2)!;

    node1.neighbors.push(bond.atomId2);
    node2.neighbors.push(bond.atomId1);

    node1.bondTypes[bond.atomId2] = bond.type;
    node2.bondTypes[bond.atomId1] = bond.type;
  }

  return graph;
}

/**
 * Find all carbon atoms in the molecule
 */
function findCarbons(molecule: Molecule): MoleculeAtom[] {
  return molecule.atoms.filter((atom) => atom.symbol === 'C');
}

/**
 * Find the longest carbon chain using DFS
 * Returns the IDs of atoms in the chain
 */
function findLongestCarbonChain(
  molecule: Molecule,
  graph: Map<string, GraphNode>
): ChainInfo {
  const carbons = findCarbons(molecule);

  if (carbons.length === 0) {
    return { atomIds: [], length: 0 };
  }

  let longestChain: string[] = [];
  const atomById = new Map(molecule.atoms.map((atom) => [atom.id, atom]));

  // DFS from each carbon, keeping the longest simple carbon path found.
  for (const carbon of carbons) {
    const visited = new Set<string>();
    const path: string[] = [];

    function dfs(atomId: string): void {
      visited.add(atomId);
      path.push(atomId);

      if (path.length > longestChain.length) {
        longestChain = [...path];
      }

      const node = graph.get(atomId)!;
      for (const neighborId of node.neighbors) {
        const neighbor = atomById.get(neighborId);
        if (!neighbor) continue;

        // Only follow carbon atoms in the chain.
        if (neighbor.symbol === 'C' && !visited.has(neighborId)) {
          dfs(neighborId);
        }
      }

      path.pop();
      visited.delete(atomId);
    }

    dfs(carbon.id);
  }

  return {
    atomIds: longestChain,
    length: longestChain.length,
  };
}

/**
 * Count connected components made only of carbon-carbon bonds.
 * If there are multiple components, the canvas does not represent one carbon skeleton.
 */
function getCarbonComponents(
  molecule: Molecule,
  graph: Map<string, GraphNode>
): string[][] {
  const carbonIds = new Set(
    molecule.atoms.filter((atom) => atom.symbol === 'C').map((atom) => atom.id)
  );

  const visited = new Set<string>();
  const components: string[][] = [];

  for (const carbonId of carbonIds) {
    if (visited.has(carbonId)) continue;

    const component: string[] = [];
    const stack = [carbonId];
    visited.add(carbonId);

    while (stack.length > 0) {
      const current = stack.pop()!;
      component.push(current);

      const node = graph.get(current);
      if (!node) continue;

      for (const neighborId of node.neighbors) {
        if (!carbonIds.has(neighborId) || visited.has(neighborId)) {
          continue;
        }

        visited.add(neighborId);
        stack.push(neighborId);
      }
    }

    components.push(component);
  }

  return components;
}

/**
 * Determine unsaturation (double/triple bonds) on the ordered main carbon chain.
 */
function detectMainChainUnsaturation(
  orderedChain: string[],
  graph: Map<string, GraphNode>
): {
  type: 'none' | 'double' | 'triple';
  position: number;
} {
  let firstDoublePos = 0;
  let firstTriplePos = 0;

  for (let i = 0; i < orderedChain.length - 1; i++) {
    const current = orderedChain[i];
    const next = orderedChain[i + 1];
    const bondType = graph.get(current)?.bondTypes[next];

    if (bondType === 'triple' && firstTriplePos === 0) {
      firstTriplePos = i + 1;
    }

    if (bondType === 'double' && firstDoublePos === 0) {
      firstDoublePos = i + 1;
    }
  }

  if (firstTriplePos > 0) {
    return { type: 'triple', position: firstTriplePos };
  }

  if (firstDoublePos > 0) {
    return { type: 'double', position: firstDoublePos };
  }

  return { type: 'none', position: 0 };
}

/**
 * Get the main chain considering functional groups (alcohols take precedence)
 * Reorders the chain so functional groups are numbered with lowest numbers
 */
function orderChainForFunctionalGroups(
  chainAtomIds: string[],
  molecule: Molecule,
  graph: Map<string, GraphNode>
): string[] {
  if (chainAtomIds.length <= 1) return chainAtomIds;

  // Look for functional groups attached to the chain
  const functionalGroupAtoms = new Set<string>();

  for (const atomId of chainAtomIds) {
    const node = graph.get(atomId)!;
    for (const neighborId of node.neighbors) {
      const neighbor = molecule.atoms.find((a) => a.id === neighborId)!;
      // Check for oxygen atoms (for OH, C=O, etc.)
      if (neighbor.symbol === 'O' && !chainAtomIds.includes(neighborId)) {
        functionalGroupAtoms.add(atomId);
        break;
      }
    }
  }

  // If there's a functional group, order chain so functional group gets lowest number
  if (functionalGroupAtoms.size > 0) {
    const fgAtom = Array.from(functionalGroupAtoms)[0];
    const fgIndex = chainAtomIds.indexOf(fgAtom);

    // Reverse if functional group is in second half
    if (fgIndex >= chainAtomIds.length / 2) {
      return [...chainAtomIds].reverse();
    }
  }

  return chainAtomIds;
}

/**
 * Detect functional groups in the molecule
 */
function detectFunctionalGroup(
  molecule: Molecule,
  graph: Map<string, GraphNode>,
  chainAtomIds: string[]
): FunctionalGroupInfo {
  const atomById = new Map(molecule.atoms.map((atom) => [atom.id, atom]));

  // Check each atom in the chain for functional groups
  for (let i = 0; i < chainAtomIds.length; i++) {
    const atomId = chainAtomIds[i];
    const node = graph.get(atomId)!;

    // Scan neighbors for oxygen or other heteroatoms
    for (const neighborId of node.neighbors) {
      const neighbor = atomById.get(neighborId);
      if (!neighbor) continue;

      if (neighbor.symbol === 'O') {
        // Check bond type
        const bondType = node.bondTypes[neighborId];

        // If neighbor is O, check what functional group it is
        const oNode = graph.get(neighborId)!;

        if (bondType === 'double') {
          // Check if this is aldeheyde or ketone
          if (i === chainAtomIds.length - 1) {
            // Terminal carbon = aldehyde
            return {
              type: 'aldehyde',
              position: i + 1,
              atomId,
            };
          } else {
            // Internal carbon = ketone
            return {
              type: 'ketone',
              position: i + 1,
              atomId,
            };
          }
        }

        if (bondType === 'single') {
          // Check if O is bonded to H (alcohol) or C (ether)
          // Simplified: assume alcohol if O has only 1 bond to this C
          if (oNode.neighbors.length === 1) {
            return {
              type: 'alcohol',
              position: i + 1,
              atomId,
            };
          }
        }
      } else if (neighbor.symbol === 'N') {
        // Amine
        return {
          type: 'amine',
          position: i + 1,
          atomId,
        };
      } else if (neighbor.symbol === 'S') {
        // Thiol: chain carbon single-bonded to sulfur, and sulfur bonded to hydrogen.
        const sNode = graph.get(neighborId);
        if (!sNode || node.bondTypes[neighborId] !== 'single') {
          continue;
        }

        const hasHydrogenNeighbor = sNode.neighbors.some((sNeighborId) => {
          if (sNeighborId === atomId) return false;
          return atomById.get(sNeighborId)?.symbol === 'H';
        });

        if (hasHydrogenNeighbor) {
          return {
            type: 'thiol',
            position: i + 1,
            atomId,
          };
        }
      }
    }
  }

  return {
    type: 'none',
    position: 0,
    atomId: '',
  };
}

/**
 * Get the name of a hydrocarbon based on carbon chain length
 */
function getHydrocarbonName(length: number): string {
  const names: Record<number, string> = {
    1: 'meth',
    2: 'eth',
    3: 'prop',
    4: 'but',
    5: 'pent',
    6: 'hex',
    7: 'hept',
    8: 'oct',
    9: 'non',
    10: 'dec',
    11: 'undec',
    12: 'dodec',
  };

  return names[length] || `C${length}`;
}

/**
 * Find all substituents (branches) on the main chain
 */
function findSubstituents(
  molecule: Molecule,
  graph: Map<string, GraphNode>,
  mainChain: string[]
): Substituent[] {
  const substituents: Substituent[] = [];
  const mainChainSet = new Set(mainChain);

  for (let i = 0; i < mainChain.length; i++) {
    const chainAtomId = mainChain[i];
    const node = graph.get(chainAtomId)!;

    // Look for non-chain neighbors
    for (const neighborId of node.neighbors) {
      const neighbor = molecule.atoms.find((a) => a.id === neighborId)!;

      if (!mainChainSet.has(neighborId) && neighbor.symbol === 'C') {
        // Found a carbon branch
        // Count length of branch
        const branchLength = countBranchLength(
          neighborId,
          chainAtomId,
          molecule,
          graph
        );
        const branchName = getHydrocarbonName(branchLength) + 'yl';

        substituents.push({
          position: i + 1,
          name: branchName,
          count: 1,
        });
      }
    }
  }

  return substituents;
}

/**
 * Count the length of a branch starting from a given atom
 */
function countBranchLength(
  startAtomId: string,
  parentAtomId: string,
  molecule: Molecule,
  graph: Map<string, GraphNode>
): number {
  let length = 1;
  const visited = new Set<string>([parentAtomId]);

  function dfs(atomId: string): number {
    visited.add(atomId);
    let maxChild = 0;

    const node = graph.get(atomId)!;
    for (const neighborId of node.neighbors) {
      const neighbor = molecule.atoms.find((a) => a.id === neighborId)!;

      if (
        neighbor.symbol === 'C' &&
        !visited.has(neighborId)
      ) {
        const childLength = dfs(neighborId);
        maxChild = Math.max(maxChild, childLength);
      }
    }

    return 1 + maxChild;
  }

  return dfs(startAtomId);
}

/**
 * Format substituents into IUPAC nomenclature
 */
function formatSubstituents(substituents: Substituent[]): string {
  if (substituents.length === 0) {
    return '';
  }

  // Group by name
  const grouped: Record<string, number[]> = {};
  for (const sub of substituents) {
    if (!grouped[sub.name]) {
      grouped[sub.name] = [];
    }
    grouped[sub.name].push(sub.position);
  }

  // Sort alphabetically and format
  const parts: string[] = [];
  const names = Object.keys(grouped).sort();

  for (const name of names) {
    const positions = grouped[name];
    const positionStr = positions.join(',');

    if (positions.length === 1) {
      parts.push(`${positionStr}-${name}`);
    } else {
      // Use prefixes: di-, tri-, tetra-, penta-, etc.
      const prefixes: Record<number, string> = {
        2: 'di',
        3: 'tri',
        4: 'tetra',
        5: 'penta',
      };
      const prefix = prefixes[positions.length] || positions.length.toString();
      parts.push(`${positionStr}-${prefix}${name}`);
    }
  }

  return parts.join('-');
}

/**
 * Generate IUPAC name for a molecule
 * @param molecule The molecule to name
 * @returns IUPAC name string
 */
export function generateIUPACName(molecule: Molecule): string {
  const graph = buildGraph(molecule);
  const carbonComponents = getCarbonComponents(molecule, graph);

  // A single IUPAC parent name requires one connected carbon skeleton.
  if (carbonComponents.length > 1) {
    return '(multiple carbon fragments)';
  }

  const chainInfo = findLongestCarbonChain(molecule, graph);

  // Handle non-carbon molecules
  if (chainInfo.length === 0) {
    return '(no carbon chain)';
  }

  // Do not provide a finalized IUPAC name for chemically incomplete/invalid structures.
  const valenceStatus = validateMoleculeValence(molecule);
  if (!valenceStatus.isValid) {
    return '(invalid valence)';
  }

  const completionStatus = validateMoleculeCompletion(molecule);
  if (!completionStatus.isValid) {
    return '(incomplete structure)';
  }

  const hasSulfur = molecule.atoms.some((atom) => atom.symbol === 'S');

  // Order chain for functional groups
  const orderedChain = orderChainForFunctionalGroups(
    chainInfo.atomIds,
    molecule,
    graph
  );

  // Detect functional groups
  const functionalGroup = detectFunctionalGroup(
    molecule,
    graph,
    orderedChain
  );

  // Find substituents
  const substituents = findSubstituents(molecule, graph, orderedChain);
  const unsaturation = detectMainChainUnsaturation(orderedChain, graph);

  // Build name
  const baseName = getHydrocarbonName(orderedChain.length);
  let suffix = 'ane'; // Default for alkane

  if (unsaturation.type === 'double') {
    suffix = orderedChain.length > 2 ? `${unsaturation.position}-ene` : 'ene';
  } else if (unsaturation.type === 'triple') {
    suffix = orderedChain.length > 2 ? `${unsaturation.position}-yne` : 'yne';
  }

  // Apply functional group suffix
  if (functionalGroup.type === 'alcohol') {
    suffix = 'ol';
  } else if (functionalGroup.type === 'aldehyde') {
    suffix = 'al';
  } else if (functionalGroup.type === 'ketone') {
    suffix = 'one';
  } else if (functionalGroup.type === 'amine') {
    suffix = 'amine';
  } else if (functionalGroup.type === 'thiol') {
    suffix = 'thiol';
  }

  // Avoid silently dropping sulfur from the generated name when not in a supported pattern.
  if (hasSulfur && functionalGroup.type !== 'thiol') {
    return '(sulfur-containing structure)';
  }

  // Build final name
  const substituentPart = formatSubstituents(substituents);
  let name = baseName + suffix;

  if (substituentPart) {
    name = substituentPart + '-' + name;
  }

  // Add functional group position if needed
  if (
    functionalGroup.type !== 'none' &&
    orderedChain.length > 2
  ) {
    // Position only matters if there are multiple positions
    name = baseName + functionalGroup.position + suffix;

    if (substituentPart) {
      name = substituentPart + '-' + name;
    }
  }

  return name;
}

/**
 * Parse IUPAC name to get structured information
 * Returns breakdown of the molecule name components
 */
export function parseIUPACName(
  name: string
): {
  prefix: string;
  base: string;
  suffix: string;
} {
  // Simple parsing - can be enhanced
  const match = name.match(/^(.*?)([a-z]+?)([a-z]+)$/i);

  return {
    prefix: match?.[1] || '',
    base: match?.[2] || name,
    suffix: match?.[3] || '',
  };
}
