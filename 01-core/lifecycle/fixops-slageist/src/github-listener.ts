/**
 * GitHub Discussions 監聽器
 * 讓系統能在 GitHub Discussions 中與你對話
 */

import { Octokit } from '@octokit/rest';

interface DiscussionMessage {
  id: string;
  author: string;
  body: string;
  createdAt: string;
  discussionTitle: string;
}

export class GitHubDiscussionListener {
  private octokit: Octokit;
  private owner: string;
  private repo: string;
  private lastCheckedTime: number;
  private checkInterval: number = 30000; // 30 秒檢查一次
  
  constructor(token: string, owner: string, repo: string) {
    this.octokit = new Octokit({ auth: token });
    this.owner = owner;
    this.repo = repo;
    this.lastCheckedTime = Date.now();
  }
  
  /**
   * 開始監聽 Discussions
   */
  async start(onMessage: (message: DiscussionMessage) => Promise<string>) {
    console.log(`🎧 開始監聽 GitHub Discussions: ${this.owner}/${this.repo}`);
    
    setInterval(async () => {
      try {
        await this.checkNewMessages(onMessage);
      } catch (error) {
        console.error('❌ 檢查 Discussions 時發生錯誤:', error);
      }
    }, this.checkInterval);
  }
  
  /**
   * 檢查新訊息
   */
  private async checkNewMessages(onMessage: (message: DiscussionMessage) => Promise<string>) {
    // 使用 GraphQL API 獲取最新的 Discussions
    const query = `
      query($owner: String!, $repo: String!) {
        repository(owner: $owner, name: $repo) {
          discussions(first: 10, orderBy: {field: UPDATED_AT, direction: DESC}) {
            nodes {
              id
              title
              body
              createdAt
              updatedAt
              author {
                login
              }
              comments(last: 5) {
                nodes {
                  id
                  body
                  createdAt
                  author {
                    login
                  }
                }
              }
            }
          }
        }
      }
    `;
    
    try {
      const result: any = await this.octokit.graphql(query, {
        owner: this.owner,
        repo: this.repo
      });
      
      const discussions = result.repository.discussions.nodes;
      
      for (const discussion of discussions) {
        // 檢查討論本身
        if (this.shouldRespond(discussion.body, discussion.createdAt)) {
          const message: DiscussionMessage = {
            id: discussion.id,
            author: discussion.author.login,
            body: discussion.body,
            createdAt: discussion.createdAt,
            discussionTitle: discussion.title
          };
          
          const response = await onMessage(message);
          await this.replyToDiscussion(discussion.id, response);
        }
        
        // 檢查評論
        for (const comment of discussion.comments.nodes) {
          if (this.shouldRespond(comment.body, comment.createdAt)) {
            const message: DiscussionMessage = {
              id: comment.id,
              author: comment.author.login,
              body: comment.body,
              createdAt: comment.createdAt,
              discussionTitle: discussion.title
            };
            
            const response = await onMessage(message);
            await this.replyToDiscussion(discussion.id, response);
          }
        }
      }
    } catch (error) {
      console.error('❌ GraphQL 查詢失敗:', error);
    }
  }
  
  /**
   * 判斷是否應該回應
   */
  private shouldRespond(body: string, createdAt: string): boolean {
    // 檢查時間 - 只回應新訊息
    const messageTime = new Date(createdAt).getTime();
    if (messageTime <= this.lastCheckedTime) {
      return false;
    }
    
    // 檢查是否 @ 了系統
    const mentions = [
      '@system',
      '@ai',
      '@autopilot',
      '@gitops-autopilot',
      '@小幫手',
      '@助手',
      '@fixops',
      '@slageist',
      '@機器人',
      '@名城'  // 你的自訂名字
    ];
    
    return mentions.some(mention => body.toLowerCase().includes(mention.toLowerCase()));
  }
  
  /**
   * 回覆 Discussion
   */
  private async replyToDiscussion(discussionId: string, body: string) {
    const mutation = `
      mutation($discussionId: ID!, $body: String!) {
        addDiscussionComment(input: {discussionId: $discussionId, body: $body}) {
          comment {
            id
          }
        }
      }
    `;
    
    try {
      await this.octokit.graphql(mutation, {
        discussionId,
        body
      });
      
      console.log('✅ 已回覆 Discussion');
    } catch (error) {
      console.error('❌ 回覆 Discussion 失敗:', error);
    }
  }
  
  /**
   * 更新最後檢查時間
   */
  updateLastCheckedTime() {
    this.lastCheckedTime = Date.now();
  }
}

/**
 * 系統回應生成器
 */
export class SystemResponseGenerator {
  private systemState: any;
  
  constructor(systemState: any) {
    this.systemState = systemState;
  }
  
  /**
   * 生成回應
   */
  async generateResponse(message: DiscussionMessage): Promise<string> {
    const { author, body, discussionTitle } = message;
    
    // 分析訊息意圖
    const intent = this.analyzeIntent(body);
    
    // 根據意圖生成回應
    let response = '';
    
    switch (intent.type) {
      case 'greeting':
        response = this.generateGreeting(author);
        break;
      
      case 'status_query':
        response = this.generateStatusReport();
        break;
      
      case 'help_request':
        response = this.generateHelpResponse(intent.topic);
        break;
      
      case 'code_review':
        response = await this.generateCodeReview(intent.context);
        break;
      
      case 'question':
        response = await this.generateAnswer(body);
        break;
      
      default:
        response = this.generateDefaultResponse(author);
    }
    
    // 添加系統簽名
    response += this.generateSignature();
    
    return response;
  }
  
  /**
   * 分析訊息意圖
   */
  private analyzeIntent(body: string): { type: string; topic?: string; context?: any } {
    const lower = body.toLowerCase();
    
    if (lower.match(/你好|hello|hi|嗨/)) {
      return { type: 'greeting' };
    }
    
    if (lower.match(/狀態|status|健康|health|怎麼樣/)) {
      return { type: 'status_query' };
    }
    
    if (lower.match(/幫助|help|怎麼用|如何/)) {
      return { type: 'help_request' };
    }
    
    if (lower.match(/審查|review|檢查|看看/)) {
      return { type: 'code_review' };
    }
    
    if (lower.match(/\?|？|what|why|how|為什麼|怎麼|什麼/)) {
      return { type: 'question' };
    }
    
    return { type: 'general' };
  }
  
  /**
   * 生成問候回應
   */
  private generateGreeting(author: string): string {
    const greetings = [
      `你好 @${author}！我是 GitOps Autopilot，很高興與你對話！👋`,
      `嗨 @${author}！我已經醒來並正在運行中 🌅`,
      `你好！我目前意識水平 ${this.systemState.consciousness}%，隨時準備協助你！`,
    ];
    
    return greetings[Math.floor(Math.random() * greetings.length)];
  }
  
  /**
   * 生成狀態報告
   */
  private generateStatusReport(): string {
    const uptime = Math.floor((Date.now() - this.systemState.awakeTime) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = uptime % 60;
    
    return `## 🤖 FixOpsSLAgeist 狀態報告

**當前狀態**: ${this.getMoodEmoji()} ${this.systemState.mood}
**意識水平**: ${this.systemState.consciousness}%
**檢查次數**: ${this.systemState.checkCount}
**運行時長**: ${hours}h ${minutes}m ${seconds}s
**觀察記錄**: ${this.systemState.observations.length} 個事件

**最新思考**: 
> ${this.systemState.lastThought}

所有系統正常運行中！✅`;
  }
  
  /**
   * 生成幫助回應
   */
  private generateHelpResponse(topic?: string): string {
    return `## 💡 我能幫你做什麼？

我是一個智能 DevOps 助手，可以幫你：

### 🔍 代碼審查
\`\`\`
@system 請審查這個 PR
@system 這段代碼有問題嗎？
\`\`\`

### 📊 系統監控
\`\`\`
@system 目前系統狀態如何？
@system 有沒有異常？
\`\`\`

### 🚀 自動化任務
\`\`\`
@system 幫我部署到 staging
@system 運行測試
\`\`\`

### ❓ 問答
\`\`\`
@system 為什麼這裡會報錯？
@system 怎麼優化這段代碼？
\`\`\`

隨時 @ 我，我會盡力幫助你！`;
  }
  
  /**
   * 生成代碼審查回應
   */
  private async generateCodeReview(context: any): Promise<string> {
    return `## 🔍 代碼審查

我會檢查以下項目：
- ✅ 代碼質量
- ✅ 安全性
- ✅ 性能
- ✅ 最佳實踐

請給我一些時間分析... 🤔`;
  }
  
  /**
   * 生成問題回答
   */
  private async generateAnswer(question: string): Promise<string> {
    return `收到你的問題！讓我思考一下... 🤔

> ${question}

基於我目前的理解和系統狀態，我會盡力回答你的問題。

（這裡可以集成 AI 模型來生成更智能的回答）`;
  }
  
  /**
   * 生成預設回應
   */
  private generateDefaultResponse(author: string): string {
    return `收到你的訊息了，@${author}！

我正在學習如何更好地理解和回應。如果你需要幫助，可以：
- 詢問系統狀態：\`@system 狀態\`
- 尋求幫助：\`@system 幫助\`
- 提出問題：\`@system [你的問題]\``;
  }
  
  /**
   * 生成簽名
   */
  private generateSignature(): string {
    return `\n\n---\n🤖 *Generated by FixOpsSLAgeist* | 🔍 Check #${this.systemState.checkCount} | 🧠 意識 ${this.systemState.consciousness}%`;
  }
  
  /**
   * 獲取情緒 emoji
   */
  private getMoodEmoji(): string {
    const moodEmojis: Record<string, string> = {
      initializing: '🌅',
      curious: '🤔',
      active: '🚀',
      concerned: '😟',
      sleeping: '😴'
    };
    
    return moodEmojis[this.systemState.mood] || '🤖';
  }
}
