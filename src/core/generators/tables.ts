import { Question, TablesConfig } from '../../types';
import { IQuestionGenerator } from './base';
import { PRNG, defaultPRNG, shuffle } from '../math/prng';

export class TablesSequenceTracker {
  private queue: Array<{ table: number; multiplier: number }> = [];
  private lastConfigKey: string = '';

  private buildConfigKey(config: TablesConfig): string {
    const tables = [...(config.selectedTables && config.selectedTables.length > 0 ? config.selectedTables : [12])].sort((a, b) => a - b);
    const start = Math.max(1, Math.min(config.rangeStart || 1, config.rangeEnd || 10));
    const end = Math.max(start, Math.max(config.rangeStart || 1, config.rangeEnd || 10));
    return JSON.stringify({
      tables,
      start,
      end,
      sequenceMode: config.sequenceMode || 'dodge',
    });
  }

  public getNext(config: TablesConfig, prng: PRNG = defaultPRNG): { table: number; multiplier: number } {
    const configKey = this.buildConfigKey(config);
    if (configKey !== this.lastConfigKey || this.queue.length === 0) {
      this.lastConfigKey = configKey;
      this.replenish(config, prng);
    }
    return this.queue.shift()!;
  }

  private replenish(config: TablesConfig, prng: PRNG): void {
    const tables = config.selectedTables && config.selectedTables.length > 0 ? config.selectedTables : [12];
    const start = Math.max(1, Math.min(config.rangeStart || 1, config.rangeEnd || 10));
    const end = Math.max(start, Math.max(config.rangeStart || 1, config.rangeEnd || 10));

    const items: Array<{ table: number; multiplier: number }> = [];
    for (const t of tables) {
      for (let m = start; m <= end; m++) {
        items.push({ table: t, multiplier: m });
      }
    }

    if (config.sequenceMode === 'dodge') {
      this.queue = shuffle(items, prng);
    } else {
      // Normal sequence: in ascending order of multiplier
      this.queue = [...items];
    }
  }

  public reset(): void {
    this.queue = [];
    this.lastConfigKey = '';
  }
}

export const globalTablesTracker = new TablesSequenceTracker();

export const TablesGenerator: IQuestionGenerator<TablesConfig> = {
  categoryId: 'tables',
  name: 'Multiplication Tables',
  description: 'Times tables drill with normal sequence and randomized Dodge Mode.',
  defaultConfig: {
    selectedTables: [14],
    rangeStart: 1,
    rangeEnd: 10,
    sequenceMode: 'dodge',
    direction: 'direct',
  },
  generate(config: TablesConfig, prng: PRNG = defaultPRNG): Question {
    const { table, multiplier } = globalTablesTracker.getNext(config, prng);
    const product = table * multiplier;

    let isReverse = false;
    if (config.direction === 'reverse') {
      isReverse = true;
    } else if (config.direction === 'mixed') {
      isReverse = prng() < 0.5;
    }

    const id = `table_${Date.now()}_${Math.floor(prng() * 1000000)}`;

    if (isReverse) {
      // Reverse mode: e.g. 98 \div 14 = ? (expected: 7)
      return {
        id,
        categoryId: 'tables',
        subType: 'tables_reverse',
        displayKaTeX: `${product} \\div ${table}`,
        plainTextPrompt: `${product} ÷ ${table} = ?`,
        expectedAnswer: multiplier.toString(),
        numericAnswer: multiplier,
        acceptableAnswers: [multiplier.toString()],
        format: 'integer',
        metadata: {
          operands: [product, table],
          operator: '÷',
          tag: `table-${table}`,
          details: `Table ${table} × ${multiplier}`,
          table,
          multiplier,
        },
      };
    } else {
      // Direct mode: e.g. 14 \times 7 = ? (expected: 98)
      return {
        id,
        categoryId: 'tables',
        subType: 'tables_direct',
        displayKaTeX: `${table} \\times ${multiplier}`,
        plainTextPrompt: `${table} × ${multiplier} = ?`,
        expectedAnswer: product.toString(),
        numericAnswer: product,
        acceptableAnswers: [product.toString()],
        format: 'integer',
        metadata: {
          operands: [table, multiplier],
          operator: '×',
          tag: `table-${table}`,
          details: `Table ${table} × ${multiplier}`,
          table,
          multiplier,
        },
      };
    }
  },
};
