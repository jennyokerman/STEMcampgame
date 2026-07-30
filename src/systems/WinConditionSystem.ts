import type { WinConditionType } from '../config/types';

export interface WinConditionState {
  goalReached: boolean;
  allCollected: boolean;
  timerSurvived: boolean;
  allEnemiesDefeated: boolean;
}

/**
 * Evaluates one or more win conditions from config.
 * All active conditions in the array must be satisfied to win.
 */
export class WinConditionSystem {
  private conditions: WinConditionType[];
  private state: WinConditionState = {
    goalReached: false,
    allCollected: false,
    timerSurvived: false,
    allEnemiesDefeated: false,
  };

  onWin?: () => void;

  constructor(conditions: WinConditionType[]) {
    this.conditions = conditions;
  }

  getActiveConditions(): WinConditionType[] {
    return [...this.conditions];
  }

  markGoalReached(): void {
    this.state.goalReached = true;
    this.checkWin();
  }

  markAllCollected(): void {
    this.state.allCollected = true;
    this.checkWin();
  }

  markTimerSurvived(): void {
    this.state.timerSurvived = true;
    this.checkWin();
  }

  markAllEnemiesDefeated(): void {
    this.state.allEnemiesDefeated = true;
    this.checkWin();
  }

  isWon(): boolean {
    return this.conditions.every((condition) => this.isConditionMet(condition));
  }

  private isConditionMet(condition: WinConditionType): boolean {
    switch (condition) {
      case 'reachGoal':
        return this.state.goalReached;
      case 'collectAll':
        return this.state.allCollected;
      case 'surviveTimer':
        return this.state.timerSurvived;
      case 'defeatAllEnemies':
        return this.state.allEnemiesDefeated;
      default:
        return false;
    }
  }

  private checkWin(): void {
    if (this.isWon()) {
      this.onWin?.();
    }
  }

  reset(): void {
    this.state = {
      goalReached: false,
      allCollected: false,
      timerSurvived: false,
      allEnemiesDefeated: false,
    };
  }
}
