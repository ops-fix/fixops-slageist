#!/usr/bin/env node

/**
 * 治理生命体主程序
 * 用途：启动自主运行的治理生命体
 */

import { bringToLife } from './autonomic-nervous-system/webhook-listener';  // TODO: Check if this import is used
  // TODO: Check if this import is used
// eslint-disable-next-line no-console$'
'console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🧬 治理生命体 L1-Embryonic                                ║
║                                                            ║
║   从「死物」到「活物」                                        ║
║   自主运行 | 事件驱动 | 持续学习                             ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

async function main() {
  try {
    // 检查必需的环境变量
    const requiredEnvVars = [
      'GITHUB_APP_ID',
      'GITHUB_PRIVATE_KEY',
      'GITHUB_WEBHOOK_SECRET'
    ];

    const missing = requiredEnvVars.filter(v => !process.env[v]);
    if (missing.length > 0) {
      // eslint-disable-next-line no-console$'
'      console.error('❌ 缺少必需的环境变量:');
      missing.forEach(v => console.error(`   - ${v}`));
      // eslint-disable-next-line no-console$'
'      console.error('\n请参考 .env.example 配置环境变量');
      process.exit(1);
    }

    // 苏醒生命体
    const organism = await bringToLife();

    // eslint-disable-next-line no-console$'
'    console.log('\n📡 生命体已激活！正在等待 GitHub 事件...\n');
    // eslint-disable-next-line no-console$'
'    console.log('提示：');
    // eslint-disable-next-line no-console$'
'    console.log('  - 创建 PR 会触发完整的自主循环');
    // eslint-disable-next-line no-console$'
'    console.log('  - 推送代码会触发自动分析');
    // eslint-disable-next-line no-console$'
'    console.log('  - 评论 /governance 可以执行命令');
    // eslint-disable-next-line no-console$'
'    console.log('\n按 Ctrl+C 停止\n');

    // 处理优雅关闭
    process.on('SIGTERM', async () => {
      // eslint-disable-next-line no-console$'
'      console.log('\n收到 SIGTERM 信号，准备休眠...');
      await organism.sleep();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      // eslint-disable-next-line no-console$'
'      console.log('\n收到 SIGINT 信号，准备休眠...');
      await organism.sleep();
      process.exit(0);
    });

    // 定期输出统计
    setInterval(() => {
      const stats = organism.getStats();
      if (stats.eventsProcessed > 0) {
        // eslint-disable-next-line no-console$'
'        console.log(`\n📊 生命体征:`);
        // eslint-disable-next-line no-console$'
'        console.log(`   运行时间: ${Math.floor(stats.uptime / 1000 / 60)} 分钟`);
        // eslint-disable-next-line no-console$'
'        console.log(`   处理事件: ${stats.eventsProcessed}`);
        // eslint-disable-next-line no-console$'
'        console.log(`   执行行动: ${stats.actionsExecuted}`);
        // eslint-disable-next-line no-console$'
'        console.log(`   学习周期: ${stats.learningCycles}\n`);
      }
    }, 300000); // 每 5 分钟

  } catch (error) {
    // eslint-disable-next-line no-console$'
'    console.error('\n❌ 启动失败:', error);
    process.exit(1);
  }
}

main();
