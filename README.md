# Estudo de Kubernetes - App TypeScript

Projeto de estudo de Kubernetes utilizando uma aplicação TypeScript com Bun e Elysia.

## Estrutura do Projeto

```
app-ts/
├── app/
│   ├── src/                    # Código fonte da aplicação
│   │   ├── index.ts            # Entrada principal
│   │   └── health/             # Health checks
│   ├── k8s/                    # Manifests Kubernetes da aplicação
│   │   ├── deployment.yml      # Deployment com probes e volumes
│   │   ├── service.yml         # Service ClusterIP
│   │   ├── configmap.yml       # Configurações não sensíveis
│   │   ├── secret.yml          # Dados sensíveis (API keys)
│   │   ├── hpa.yml             # Horizontal Pod Autoscaler
│   │   └── pvc.yml             # PersistentVolumeClaim
│   ├── cluster/                # Configurações do cluster
│   │   ├── kind.yml            # Configuração do Kind
│   │   ├── pv.yaml             # PersistentVolume
│   │   ├── storage-class.yaml  # StorageClass
│   │   └── metrics-server.yaml # Metrics Server para HPA
│   └── Dockerfile              # Build multi-stage com distroless
```

## Conceitos de Kubernetes Estudados

### 1. Pods e Deployments

O Deployment gerencia ReplicaSets e Pods com estratégia de atualização:

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 20%        # Máximo de pods extras durante update
    maxUnavailable: 10%  # Máximo de pods indisponíveis
```

### 2. Health Checks (Probes)

Três tipos de probes implementados:

| Probe | Endpoint | Função |
|-------|----------|--------|
| **startupProbe** | `/app-health/healthz` | Verifica se a aplicação iniciou |
| **readinessProbe** | `/app-health/readyz` | Verifica se está pronta para receber tráfego |
| **livenessProbe** | `/app-health/healthz` | Verifica se está funcionando corretamente |

### 3. ConfigMaps e Secrets

**ConfigMap** - Configurações não sensíveis:
```yaml
data:
  NODE_ENV: production
  APP_NAME: brasilllll
```

**Secret** - Dados sensíveis (base64):
```yaml
data:
  API_KEY: YzJWamNtVjBrbXdrZmVtbGt3ZW1mbHdtCg==
```

Injetados via `envFrom`:
```yaml
envFrom:
  - configMapRef:
      name: app-ts
  - secretRef:
      name: app-ts-secrets
```

### 4. Services

Service do tipo ClusterIP para comunicação interna:
```yaml
spec:
  type: ClusterIP
  selector:
    api: app-ts
  ports:
    - port: 80
      targetPort: 3000
```

### 5. Horizontal Pod Autoscaler (HPA)

Escalabilidade automática baseada em métricas:

```yaml
metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 75
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 60
```

**Políticas de escalonamento:**
- Scale Up: +2 pods a cada 5s (estabilização: 10s)
- Scale Down: -2 pods a cada 15s (estabilização: 30s)

### 6. Persistent Volumes

**PersistentVolume (PV)** - Recurso de armazenamento no cluster:
```yaml
spec:
  capacity:
    storage: 50Mi
  accessModes:
    - ReadWriteOnce
  hostPath:
    path: /mnt/tmp
```

**PersistentVolumeClaim (PVC)** - Solicitação de armazenamento:
```yaml
spec:
  resources:
    requests:
      storage: 50Mi
  storageClassName: standard
  accessModes:
    - ReadWriteOnce
```

**Montagem no Deployment:**
```yaml
volumes:
  - name: app-ts-volume
    persistentVolumeClaim:
      claimName: first-pvc
volumeMounts:
  - name: app-ts-volume
    mountPath: /usr/src/app/uploads
```

### 7. Resource Limits

Limites de recursos para QoS:
```yaml
resources:
  requests:
    memory: 100Mi
    cpu: 64m
  limits:
    memory: 200Mi
    cpu: 128m
```

### 8. Metrics Server

Necessário para HPA funcionar. Coleta métricas de CPU/memória dos pods.

## Aplicação

API REST simples com Elysia (framework para Bun):

| Endpoint | Descrição |
|----------|-----------|
| `GET /` | Hello Elysia |
| `GET /health` | Health check básico |
| `GET /env` | Retorna NODE_ENV |
| `GET /env2` | Retorna APP_NAME e API_KEY |
| `GET /app-health/healthz` | Liveness check |
| `GET /app-health/readyz` | Readiness check |

### Dockerfile

Build multi-stage otimizado:
1. **Builder**: Compila aplicação com Bun
2. **Runtime**: Imagem distroless mínima (~20MB)

## Comandos Úteis

```bash
# Criar cluster Kind
kind create cluster --name cluster-app-ts --config cluster/kind.yml

# Aplicar todos os manifests
kubectl apply -f k8s/ -n first-application

# Verificar recursos
kubectl get pods -n first-application
kubectl get svc -n first-application
kubectl get hpa -n first-application
kubectl get pvc -n first-application

# Descrever pod
kubectl describe pod <pod-name> -n first-application

# Ver logs
kubectl logs <pod-name> -n first-application

# Ver métricas (requer metrics-server)
kubectl top pods -n first-application

# Escalar manualmente
kubectl scale deployment app-ts --replicas=4 -n first-application

# Port-forward para acessar localmente
kubectl port-forward svc/app-ts 8080:80 -n first-application
```

## Pré-requisitos

- Docker
- Kind (Kubernetes in Docker)
- kubectl
- Bun (para desenvolvimento local)

## Referências

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Kind - Kubernetes in Docker](https://kind.sigs.k8s.io/)
- [Elysia Framework](https://elysiajs.com/)
- [Bun Runtime](https://bun.sh/)
