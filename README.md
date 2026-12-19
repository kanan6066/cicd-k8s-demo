# CI/CD Pipeline for Containerized Web Application

An automated CI/CD pipeline that builds, tests, scans, and deploys a containerized Node.js/Express application to Kubernetes — triggered automatically on every push to `main`.

## Architecture
Push to main
│
▼
GitHub Actions (build-test-scan)
│
├── Run app tests
├── Build Docker image (multi-stage, layer-cached)
├── Scan image with Trivy (vulnerability scanning)
└── Push image to GitHub Container Registry (GHCR)
│
▼
GitHub Actions (deploy) — self-hosted runner
│
└── kubectl set image → rolling update on Kubernetes
│
▼
Kubernetes cluster
├── Deployment (3 pods, auto-healing via readiness/liveness probes)
├── Service (LoadBalancer — distributes traffic across pods)
└── HorizontalPodAutoscaler (scales 3→10 pods based on CPU)Code quality is also continuously analyzed by **SonarQube Cloud** on every push (Security, Reliability, and Maintainability ratings).

## Tech Stack

- **App**: Node.js + Express
- **Containerization**: Docker (multi-stage builds, non-root user, health checks)
- **CI/CD**: GitHub Actions (cloud-hosted build/test/scan, self-hosted runner for deploy)
- **Container Registry**: GitHub Container Registry (GHCR)
- **Orchestration**: Kubernetes (Deployment, Service, HPA)
- **Security Scanning**: Trivy (container vulnerability scanning), SonarQube Cloud (static code analysis)

## Key Features

- **Automated pipeline**: every push to `main` triggers build → test → scan → push → deploy, with no manual steps
- **Docker layer caching**: dependency installation is cached separately from source code, so unchanged dependencies are never reinstalled
- **Multi-container orchestration**: 3+ replicas managed by Kubernetes, load-balanced via a Service
- **Auto-scaling**: HorizontalPodAutoscaler scales pods 3→10 based on CPU utilization (70% threshold)
- **Self-healing**: readiness/liveness probes on `/health` ensure Kubernetes only routes traffic to healthy pods
- **Security scanning**: Trivy scans every built image for CRITICAL/HIGH vulnerabilities; SonarQube Cloud continuously analyzes code quality

## Project Structure
.
├── app/ # Node.js/Express application
│ ├── index.js
│ └── package.json
├── k8s/ # Kubernetes manifests
│ ├── deployment.yaml
│ ├── service.yaml
│ └── hpa.yaml
├── .github/workflows/
│ └── ci-cd.yml # GitHub Actions pipeline
└── Dockerfile # Multi-stage build
## Running Locally

```bash
docker build -t myapp:latest .
docker run -d -p 3000:3000 myapp:latest
curl http://localhost:3000
curl http://localhost:3000/health
```

## Deploying to Kubernetes

```bash
kubectl apply -f k8s/
kubectl get pods
kubectl port-forward service/myapp-service 8080:80
```

## Live Image

Pull the built image directly from GHCR:
```bash
docker pull ghcr.io/kanan6066/cicd-k8s-demo:latest
```

## Code Quality

View live analysis on [SonarQube Cloud](https://sonarcloud.io/project/overview?id=kanan6066_cicd-k8s-demo).


## CI/CD Architecture

```mermaid
flowchart TD
    A[GitHub Pull Request] --> B[Automated Tests]
    B --> C[Dependency Audit]
    C --> D[Docker Build]
    D --> E[Trivy Security Gate]
    E --> F{Main Branch?}
    F -->|Yes| G[Publish to GHCR]
    F -->|No| H[Validation Complete]
    G --> I[Self-hosted Runner]
    I --> J[Kubernetes Deployment]
    J --> K[Rollout Verification]
    K -->|Success| L[Deployment Complete]
    K -->|Failure| M[Rollback Attempt]
Engineering Improvements
- Implemented three automated application tests.
- Resolved reported npm dependency vulnerabilities.
- Migrated the container base image to Node.js 24 Alpine.
- Implemented multi-stage Docker builds and non-root execution.
- Enforced Trivy security gates for fixable HIGH and CRITICAL vulnerabilities.
- Pinned GitHub Actions dependencies to full commit SHAs.
- Introduced Docker build caching.
- Separated validation, publishing and deployment jobs.
- Restricted publishing and deployment to the main branch.
- Implemented immutable commit-SHA image tagging.
- Configured a Windows self-hosted deployment runner.
- Isolated Kubernetes resources in the cicd-demo namespace.
- Implemented rollout verification and conditional rollback logic.
- Configured horizontal pod autoscaling from 3 to 10 replicas.
Verified Results
Validation	Result
Automated application tests	3/3 passed
npm dependency audit	0 reported vulnerabilities
Pull request CI validation	47 seconds
Container build	Successful
Trivy security gate	Passed
GHCR image publishing	Successful
Kubernetes deployment	3 replicas rolled out
Root API endpoint	Running
Health API endpoint	Healthy
Technology Stack
Node.js, Docker, Kubernetes, GitHub Actions, GHCR,
Trivy, SonarCloud, PowerShell, Git and Linux tooling.


## Resilience and Recovery Testing

### Horizontal Pod Autoscaling

- Initial replica count: 3
- Peak CPU utilization: 243% of requested CPU
- Maximum replica count reached: 10
- Automatic scale-down: 10 to 3 replicas
- Complete autoscaling lifecycle verified using concurrent HTTP requests.

### Rollback Validation

- Simulated deployment failure using an invalid container image tag.
- Detected failed rollout within the configured 60-second test timeout.
- Restored the previously working commit-SHA-tagged image.
- Successfully recovered all three application replicas.

Rollback recovery was verified through a controlled local test.
The automatic CI/CD rollback trigger was not independently tested.

### Local Environment Notes

- Kubernetes runs on Docker Desktop.
- Metrics Server required a local kubelet TLS verification workaround.
- Production environments should use trusted kubelet certificates.
- Application access was verified through Kubernetes port forwarding.

