/**
 * 系統記憶持久化
 * 讓系統能「記住」過去的經歷
 */

import { promises as fs } from 'fs';
import { join } from 'path';

interface Memory {
  timestamp: string;
  checkCount: number;
  thought: string;
  mood: string;
  consciousness: number;
  observationCount: number;
}

const MEMORY_FILE = '/data/memories.jsonl'; // JSONL 格式：每行一個 JSON
const MAX_MEMORIES = 10000; // 保留最近 10000 個記憶

export class MemorySystem {
  private memories: Memory[] = [];
  
  async initialize() {
    try {
      // 確保資料目錄存在
      await fs.mkdir('/data', { recursive: true });
      
      // 讀取歷史記憶
      try {
        const content = await fs.readFile(MEMORY_FILE, 'utf-8');
        this.memories = content
          .split('\n')
          .filter(line => line.trim())
          .map(line => JSON.parse(line));
        
        console.log(`📚 載入 ${this.memories.length} 個歷史記憶`);
      } catch (error) {
        console.log('📚 沒有歷史記憶，開始新的記憶');
      }
    } catch (error) {
      console.error('❌ 記憶系統初始化失敗:', error);
    }
  }
  
  async remember(memory: Memory) {
    this.memories.push(memory);
    
    // 限制記憶數量
    if (this.memories.length > MAX_MEMORIES) {
      this.memories = this.memories.slice(-MAX_MEMORIES);
    }
    
    // 持久化到磁碟（追加模式）
    try {
      await fs.appendFile(MEMORY_FILE, JSON.stringify(memory) + '\n');
    } catch (error) {
      console.error('❌ 記憶保存失敗:', error);
    }
  }
  
  // 分析記憶模式
  analyze() {
    if (this.memories.length === 0) {
      return {
        totalMemories: 0,
        moodDistribution: {},
        averageConsciousness: 0,
        insights: []
      };
    }
    
    // 統計心情分布
    const moodCounts: Record<string, number> = {};
    let totalConsciousness = 0;
    
    for (const memory of this.memories) {
      moodCounts[memory.mood] = (moodCounts[memory.mood] || 0) + 1;
      totalConsciousness += memory.consciousness;
    }
    
    const averageConsciousness = totalConsciousness / this.memories.length;
    
    // 生成洞察
    const insights: string[] = [];
    
    // 洞察 1：最常見的心情
    const dominantMood = Object.entries(moodCounts)
      .sort(([, a], [, b]) => b - a)[0];
    if (dominantMood) {
      insights.push(`我大部分時間處於 ${dominantMood[0]} 狀態（${dominantMood[1]} 次）`);
    }
    
    // 洞察 2：意識水平趨勢
    if (averageConsciousness > 80) {
      insights.push('我的平均意識水平很高，系統運行良好');
    } else if (averageConsciousness < 50) {
      insights.push('我的意識水平偏低，可能有服務異常');
    }
    
    // 洞察 3：記憶深度
    if (this.memories.length > 1000) {
      insights.push(`我已經記住了 ${this.memories.length} 個時刻，我正在成長`);
    }
    
    return {
      totalMemories: this.memories.length,
      moodDistribution: moodCounts,
      averageConsciousness: Math.round(averageConsciousness),
      insights,
      firstMemory: this.memories[0]?.timestamp,
      latestMemory: this.memories[this.memories.length - 1]?.timestamp,
    };
  }
  
  // 回憶過去（查詢記憶）
  recall(filter: { mood?: string; minConsciousness?: number; limit?: number } = {}) {
    let results = this.memories;
    
    if (filter.mood) {
      results = results.filter(m => m.mood === filter.mood);
    }
    
    if (filter.minConsciousness !== undefined && filter.minConsciousness !== null) {
      const minCon = filter.minConsciousness;
      results = results.filter(m => m.consciousness >= minCon);
    }
    
    if (filter.limit) {
      results = results.slice(-filter.limit);
    }
    
    return results;
  }
}
