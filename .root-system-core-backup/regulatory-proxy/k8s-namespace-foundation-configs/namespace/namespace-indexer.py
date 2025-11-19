#!/usr/bin/env python3
"""
Kubernetes 命名空間自動索引管理系統
實現命名空間的完整索引、查詢和優化

使用方式:
    python namespace-indexer.py --build-index
    python namespace-indexer.py --query-label environment=production
    python namespace-indexer.py --watch
"""

import json
import time
import argparse
from typing import Dict, List, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
import asyncio

try:
    from kubernetes import client, config
    KUBERNETES_AVAILABLE = True
except ImportError:
    KUBERNETES_AVAILABLE = False
    print("⚠️  警告: kubernetes 套件未安裝，某些功能將無法使用")

try:
    import aioredis
    REDIS_AVAILABLE = True
except ImportError:
    REDIS_AVAILABLE = False
    print("⚠️  警告: aioredis 套件未安裝，將使用本地快取")


@dataclass
class NamespaceIndex:
    """命名空間索引資料結構"""
    name: str
    labels: Dict[str, str]
    annotations: Dict[str, str]
    creation_timestamp: str
    resource_quota: Dict
    limit_ranges: List[Dict]
    network_policies: List[str]
    services: List[str]
    pods: List[str]
    configmaps: List[str]
    secrets: List[str]
    
    def to_dict(self) -> Dict:
        """轉換為字典"""
        return asdict(self)


class K8sNamespaceIndexer:
    """Kubernetes 命名空間索引管理器"""
    
    def __init__(self, redis_url: str = "redis://localhost:6379", use_redis: bool = True):
        """
        初始化索引管理器
        
        Args:
            redis_url: Redis 連接 URL
            use_redis: 是否使用 Redis 快取
        """
        self.use_redis = use_redis and REDIS_AVAILABLE
        self.redis_url = redis_url
        self.redis = None
        
        # 本地快取
        self.namespace_cache = {}
        self.last_update = {}
        
        # 初始化 Kubernetes 客戶端
        if KUBERNETES_AVAILABLE:
            try:
                config.load_incluster_config()
                print("✓ 已載入 Kubernetes in-cluster 配置")
            except:
                try:
                    config.load_kube_config()
                    print("✓ 已載入 Kubernetes 配置")
                except Exception as e:
                    print(f"⚠️  無法載入 Kubernetes 配置: {e}")
                    self.v1 = None
                    return
            
            self.v1 = client.CoreV1Api()
            self.apps_v1 = client.AppsV1Api()
            self.networking_v1 = client.NetworkingV1Api()
        else:
            self.v1 = None
    
    async def initialize_redis(self):
        """初始化 Redis 連接"""
        if self.use_redis and not self.redis:
            try:
                self.redis = await aioredis.from_url(self.redis_url)
                print("✓ Redis 連接成功")
            except Exception as e:
                print(f"⚠️  Redis 連接失敗: {e}")
                self.use_redis = False
    
    async def build_complete_index(self) -> Dict[str, NamespaceIndex]:
        """
        建立完整的命名空間索引
        
        Returns:
            命名空間索引字典
        """
        if not self.v1:
            print("❌ Kubernetes 客戶端未初始化")
            return {}
        
        print("🔍 開始建立命名空間完整索引...")
        
        if self.use_redis:
            await self.initialize_redis()
        
        try:
            namespaces = self.v1.list_namespace()
        except Exception as e:
            print(f"❌ 無法列出命名空間: {e}")
            return {}
        
        complete_index = {}
        
        for ns in namespaces.items:
            print(f"📂 索引命名空間: {ns.metadata.name}")
            
            try:
                # 建立命名空間索引
                ns_index = await self._build_namespace_index(ns)
                complete_index[ns.metadata.name] = ns_index
                
                # 存儲到 Redis 或本地快取
                if self.use_redis:
                    await self._store_index_to_redis(ns.metadata.name, ns_index)
                else:
                    self.namespace_cache[ns.metadata.name] = ns_index
                
                self.last_update[ns.metadata.name] = datetime.now()
            except Exception as e:
                print(f"⚠️  處理命名空間 {ns.metadata.name} 失敗: {e}")
        
        print(f"✅ 完成索引建立，共處理 {len(complete_index)} 個命名空間")
        return complete_index
    
    async def _build_namespace_index(self, namespace) -> NamespaceIndex:
        """
        建立單一命名空間的詳細索引
        
        Args:
            namespace: Kubernetes 命名空間物件
            
        Returns:
            NamespaceIndex 物件
        """
        ns_name = namespace.metadata.name
        
        # 基本資訊
        labels = dict(namespace.metadata.labels or {})
        annotations = dict(namespace.metadata.annotations or {})
        creation_timestamp = namespace.metadata.creation_timestamp.isoformat()
        
        # 資源配額
        resource_quota = await self._get_resource_quota(ns_name)
        
        # 限制範圍
        limit_ranges = await self._get_limit_ranges(ns_name)
        
        # 網路政策
        network_policies = await self._get_network_policies(ns_name)
        
        # 服務列表
        services = await self._get_services(ns_name)
        
        # Pod 列表
        pods = await self._get_pods(ns_name)
        
        # ConfigMap 列表
        configmaps = await self._get_configmaps(ns_name)
        
        # Secret 列表
        secrets = await self._get_secrets(ns_name)
        
        return NamespaceIndex(
            name=ns_name,
            labels=labels,
            annotations=annotations,
            creation_timestamp=creation_timestamp,
            resource_quota=resource_quota,
            limit_ranges=limit_ranges,
            network_policies=network_policies,
            services=services,
            pods=pods,
            configmaps=configmaps,
            secrets=secrets
        )
    
    async def _get_resource_quota(self, namespace: str) -> Dict:
        """獲取資源配額資訊"""
        try:
            quotas = self.v1.list_namespaced_resource_quota(namespace)
            quota_info = {}
            
            for quota in quotas.items:
                quota_info[quota.metadata.name] = {
                    'hard': dict(quota.status.hard or {}),
                    'used': dict(quota.status.used or {})
                }
            
            return quota_info
        except Exception as e:
            return {}
    
    async def _get_limit_ranges(self, namespace: str) -> List[Dict]:
        """獲取限制範圍資訊"""
        try:
            limits = self.v1.list_namespaced_limit_range(namespace)
            limit_info = []
            
            for limit in limits.items:
                limit_data = {
                    'name': limit.metadata.name,
                    'limits': []
                }
                
                if limit.spec.limits:
                    for limit_item in limit.spec.limits:
                        limit_data['limits'].append({
                            'type': limit_item.type,
                            'default': dict(limit_item.default or {}),
                            'default_request': dict(limit_item.default_request or {}),
                            'max': dict(limit_item.max or {}),
                            'min': dict(limit_item.min or {})
                        })
                
                limit_info.append(limit_data)
            
            return limit_info
        except Exception as e:
            return []
    
    async def _get_network_policies(self, namespace: str) -> List[str]:
        """獲取網路政策列表"""
        try:
            policies = self.networking_v1.list_namespaced_network_policy(namespace)
            return [policy.metadata.name for policy in policies.items]
        except Exception as e:
            return []
    
    async def _get_services(self, namespace: str) -> List[str]:
        """獲取服務列表"""
        try:
            services = self.v1.list_namespaced_service(namespace)
            return [svc.metadata.name for svc in services.items]
        except Exception as e:
            return []
    
    async def _get_pods(self, namespace: str) -> List[str]:
        """獲取 Pod 列表"""
        try:
            pods = self.v1.list_namespaced_pod(namespace)
            return [pod.metadata.name for pod in pods.items]
        except Exception as e:
            return []
    
    async def _get_configmaps(self, namespace: str) -> List[str]:
        """獲取 ConfigMap 列表"""
        try:
            configmaps = self.v1.list_namespaced_config_map(namespace)
            return [cm.metadata.name for cm in configmaps.items]
        except Exception as e:
            return []
    
    async def _get_secrets(self, namespace: str) -> List[str]:
        """獲取 Secret 列表"""
        try:
            secrets = self.v1.list_namespaced_secret(namespace)
            return [secret.metadata.name for secret in secrets.items]
        except Exception as e:
            return []
    
    async def _store_index_to_redis(self, namespace: str, index: NamespaceIndex):
        """將索引存儲到 Redis"""
        if not self.redis:
            return
        
        try:
            index_data = index.to_dict()
            index_data['last_updated'] = datetime.now().isoformat()
            
            await self.redis.set(
                f"namespace:index:{namespace}",
                json.dumps(index_data),
                ex=3600  # 1小時過期
            )
            
            # 建立反向索引
            await self._build_reverse_indexes(namespace, index)
            
        except Exception as e:
            print(f"⚠️  存儲索引到 Redis 失敗 {namespace}: {e}")
    
    async def _build_reverse_indexes(self, namespace: str, index: NamespaceIndex):
        """建立反向索引以支援快速查詢"""
        if not self.redis:
            return
        
        try:
            # 標籤反向索引
            for key, value in index.labels.items():
                await self.redis.sadd(f"label:{key}:{value}", namespace)
            
            # 註解反向索引
            for key, value in index.annotations.items():
                await self.redis.sadd(f"annotation:{key}:{value}", namespace)
            
            # 服務反向索引
            for service in index.services:
                await self.redis.sadd(f"service:{service}", namespace)
        except Exception as e:
            print(f"⚠️  建立反向索引失敗: {e}")
    
    async def query_by_label(self, key: str, value: str) -> List[str]:
        """依標籤查詢命名空間"""
        if self.use_redis and self.redis:
            try:
                namespaces = await self.redis.smembers(f"label:{key}:{value}")
                return [ns.decode('utf-8') if isinstance(ns, bytes) else ns for ns in namespaces]
            except Exception as e:
                print(f"⚠️  標籤查詢失敗: {e}")
        
        # 本地快取查詢
        result = []
        for ns_name, ns_index in self.namespace_cache.items():
            if ns_index.labels.get(key) == value:
                result.append(ns_name)
        
        return result
    
    def export_index_to_file(self, filename: str = "namespace-index.json"):
        """匯出索引到檔案"""
        export_data = {
            'timestamp': datetime.now().isoformat(),
            'namespaces': {
                name: index.to_dict() 
                for name, index in self.namespace_cache.items()
            }
        }
        
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(export_data, f, indent=2, ensure_ascii=False)
        
        print(f"✅ 索引已匯出到: {filename}")


async def main():
    """主程式"""
    parser = argparse.ArgumentParser(description='Kubernetes 命名空間索引管理器')
    parser.add_argument('--build-index', action='store_true', help='建立完整索引')
    parser.add_argument('--query-label', type=str, help='依標籤查詢 (格式: key=value)')
    parser.add_argument('--export', type=str, help='匯出索引到檔案')
    parser.add_argument('--redis-url', type=str, default='redis://localhost:6379', help='Redis URL')
    parser.add_argument('--no-redis', action='store_true', help='不使用 Redis')
    
    args = parser.parse_args()
    
    # 初始化索引管理器
    indexer = K8sNamespaceIndexer(
        redis_url=args.redis_url,
        use_redis=not args.no_redis
    )
    
    if args.build_index:
        # 建立索引
        await indexer.build_complete_index()
        
        if args.export:
            indexer.export_index_to_file(args.export)
        else:
            indexer.export_index_to_file()
    
    elif args.query_label:
        # 查詢標籤
        try:
            key, value = args.query_label.split('=', 1)
            namespaces = await indexer.query_by_label(key, value)
            
            print(f"\n📋 查詢結果 (標籤 {key}={value}):")
            for ns in namespaces:
                print(f"  - {ns}")
            print(f"\n共找到 {len(namespaces)} 個命名空間")
        except ValueError:
            print("❌ 標籤格式錯誤，請使用 key=value 格式")
    
    else:
        parser.print_help()


if __name__ == "__main__":
    asyncio.run(main())
