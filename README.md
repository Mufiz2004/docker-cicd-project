# Docker CI/CD Pipeline with GitHub Actions, GHCR & Azure

A practical DevOps project demonstrating automated testing, Docker image building, publishing, deployment, health checks, and automatic rollback using GitHub Actions, GitHub Container Registry (GHCR), Docker Compose, and Microsoft Azure.

## Project Overview

This project implements an end-to-end Docker-based CI/CD pipeline for a Node.js and Express application.

Whenever code is pushed to the `main` branch, GitHub Actions automatically:

1. Checks out the source code.
2. Sets up Node.js and installs dependencies.
3. Runs automated application tests.
4. Builds a Docker image.
5. Publishes the image to GitHub Container Registry.
6. Connects securely to an Azure Linux VM through SSH.
7. Deploys the new image using Docker Compose.
8. Checks application health.
9. Automatically rolls back to the previous successful version if deployment fails.

The objective is to understand how application delivery can be automated reliably using commonly used DevOps tools.

## Technologies Used

| Technology | Purpose |
|---|---|
| Ubuntu 26.04.1 LTS | Azure deployment server |
| Node.js 24 | Application runtime and CI environment |
| Express.js | Backend application |
| NPM | Dependency management |
| Node.js Test Runner | Automated testing |
| Supertest | HTTP endpoint testing |
| Docker Engine | Containerization |
| Docker Compose | Container deployment |
| Git & GitHub | Version control and source repository |
| GitHub Actions | CI/CD automation |
| GitHub Container Registry | Docker image storage |
| Microsoft Azure VM | Cloud hosting |
| SSH | Secure remote deployment |

## Project Architecture

The following diagram represents the automated deployment process.

```mermaid
flowchart TD
    A[Developer pushes code to main]
    B[GitHub Actions starts]
    C[Checkout source code]
    D[Setup Node.js and install dependencies]
    E[Run automated tests]
    F[Build Docker image]
    G[Push SHA and latest tags to GHCR]
    H[Connect to Azure VM using SSH]
    I[Pull new Docker image]
    J[Deploy using Docker Compose]
    K[Application health check]
    L{Application healthy?}
    M[Save successful deployment SHA]
    N[Automatic rollback]
    O[Restore previous successful version]

    A --> B --> C --> D --> E --> F --> G
    G --> H --> I --> J --> K --> L
    L -->|Yes| M
    L -->|No| N --> O
```

## Repository Structure

```text
docker-cicd-project/
│
├── .github/
│   └── workflows/
│       └── docker-publish.yml
│
├── screenshots/
│
├── Dockerfile
├── .dockerignore
├── .gitignore
├── compose.yaml
├── index.js
├── server.js
├── app.test.js
├── package.json
├── package-lock.json
└── README.md
```

## Application Details

The application is built using Node.js and Express.

### Available endpoints

| Endpoint | Description |
|---|---|
| `/` | Returns the application welcome message |
| `/health` | Returns application health status in JSON format |

Example health-check response:

```json
{
  "status": "OK",
  "message": "Application is healthy"
}
```

The application listens on port `3000` by default. During container deployment, the `PORT` environment variable is configured to use port `4000`.

## Docker Implementation

### Dockerfile

The project uses the following Dockerfile:

```dockerfile
FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY --chown=node:node . .

USER node

EXPOSE 4000

CMD ["npm", "start"]
```

### Important Docker practices implemented

- Uses the lightweight Node.js Alpine image.
- Uses `npm ci` for consistent dependency installation.
- Excludes development dependencies from the production image.
- Uses a non-root `node` user to run the application.
- Uses Docker layer caching through dependency-first copying.
- Uses `.dockerignore` to exclude unnecessary files from the build context.

### Docker Compose

The project uses Docker Compose to manage the application container.

```yaml
services:
  app:
    image: ghcr.io/mufiz2004/docker-cicd-project:${IMAGE_TAG:-latest}
    container_name: docker-cicd-container
    ports:
      - "4000:4000"
    environment:
      - PORT=4000
    restart: unless-stopped
```

The `IMAGE_TAG` variable allows deployment of a specific image version. If no tag is provided, Compose uses `latest`.

## Automated Application Testing

The project uses Node.js's built-in test runner and Supertest.

Two automated tests are implemented:

1. Root endpoint test — verifies the welcome message and HTTP 200 response.
2. Health endpoint test — verifies the health status and expected JSON response.

Run the tests locally:

```bash
npm ci
npm test
```

The CI pipeline must pass these tests before building and publishing the Docker image.

## GitHub Actions CI/CD Pipeline

Workflow file:

```text
.github/workflows/docker-publish.yml
```

The pipeline is triggered by pushes to the `main` branch.

### Job 1: Build and Push

The first job performs the following operations:

1. Checks out the GitHub repository.
2. Sets up Node.js 24.
3. Installs dependencies using `npm ci`.
4. Runs automated tests using `npm test`.
5. Authenticates with GitHub Container Registry.
6. Builds the Docker image.
7. Pushes the image to GHCR.

### Docker image tagging

The pipeline publishes two image tags:

```text
ghcr.io/mufiz2004/docker-cicd-project:<COMMIT_SHA>

ghcr.io/mufiz2004/docker-cicd-project:latest
```

The commit SHA tag provides an identifiable image version for each deployment. The `latest` tag provides a convenient reference to the most recently published image.

### Job 2: Deploy to Azure

The deployment job runs only after the build-and-push job succeeds.

It performs the following operations:

1. Establishes an SSH connection to the Azure VM.
2. Authenticates with GHCR using a read-only registry token.
3. Pulls the Docker image associated with the current commit SHA.
4. Deploys the image using Docker Compose.
5. Waits for the application to become healthy.
6. Saves the successful deployment SHA.

The workflow also uses GitHub Actions concurrency control to prevent simultaneous production deployments.

## GitHub Container Registry

GitHub Container Registry stores the Docker images generated by the pipeline.

Repository image:

```text
ghcr.io/mufiz2004/docker-cicd-project
```

Two credentials serve different purposes:

- `GITHUB_TOKEN`: Used by GitHub Actions to publish images.
- `GHCR_READ_TOKEN`: Used by the Azure VM to pull images.

The Azure VM does not need access to the application's source repository to deploy a published Docker image.

## Azure Deployment

The application is deployed on a Microsoft Azure Virtual Machine running Ubuntu 26.04.1 LTS.

Deployment details:

- Cloud provider: Microsoft Azure
- Operating system: Ubuntu 26.04.1 LTS
- Container runtime: Docker Engine
- Deployment method: Docker Compose
- Container name: `docker-cicd-container`
- Application port: `4000`

### Application URLs

Replace the placeholder with the current public IP of the Azure VM.

```text
Application:
http://YOUR_AZURE_VM_PUBLIC_IP:4000/

Health check:
http://YOUR_AZURE_VM_PUBLIC_IP:4000/health
```

The Azure Network Security Group must permit inbound traffic on port `4000` from the intended client IP addresses.

## GitHub Repository Secrets

The following repository secrets are configured for secure deployment:

| Secret | Purpose |
|---|---|
| `AZURE_HOST` | Azure VM public IP address |
| `AZURE_USERNAME` | SSH username |
| `AZURE_SSH_KEY` | Private SSH deployment key |
| `GHCR_READ_TOKEN` | Token used to pull private GHCR images |

Sensitive credentials are stored in GitHub repository secrets rather than hardcoded in the workflow.

## Health Checks and Automatic Rollback

One of the most important features of this project is its automatic rollback mechanism.

After deploying a new Docker image, the deployment script checks:

```text
http://localhost:4000/health
```

The script retries the health check up to 20 times, with a 3-second delay between attempts.

### Successful deployment

If the health check succeeds:

1. The deployment is considered successful.
2. The new image's commit SHA is saved in `.last-deployed-tag`.
3. The deployment job finishes successfully.

### Failed deployment

If the health check fails:

1. The deployment script detects the failure.
2. It retrieves the previously successful commit SHA.
3. It pulls the previous Docker image.
4. It recreates the application container using that image.
5. It checks whether the restored application is healthy.
6. The GitHub Actions deployment job reports failure for the unsuccessful deployment.

The previous successful deployment SHA is preserved unless the new deployment passes its health check.

This helps prevent an unsuccessful release from replacing the last known healthy version.

## Rollback Testing and Verification

The automatic rollback mechanism was practically tested during this project.

The test involved temporarily changing the deployment health-check endpoint to an invalid endpoint:

```text
/rollback-test
```

The resulting deployment failed its health check, triggering the rollback mechanism.

The rollback successfully restored the previous application version.

The restored application returned HTTP 200 from:

```text
http://localhost:4000/health
```

After completing the test:

- The correct `/health` endpoint was restored.
- The workflow changes were committed and pushed.
- The final GitHub Actions pipeline completed successfully.
- The final restoration commit was:

```text
22ad153 restore deployment health check after rollback test
```

This verified that the pipeline can detect an unhealthy deployment and restore the previously successful version.

## Useful Commands

### Application and testing

```bash
npm ci
npm test
npm start
```

### Docker commands

```bash
docker build -t docker-cicd-project .

docker images

docker ps

docker logs docker-cicd-container

docker stop docker-cicd-container

docker rm docker-cicd-container
```

### Docker Compose commands

```bash
docker compose config

docker compose up -d

docker compose ps

docker compose logs -f

docker compose down
```

### Deploy a specific image version

```bash
IMAGE_TAG=YOUR_COMMIT_SHA docker compose up -d --force-recreate
```

### Verify application health on Azure

```bash
curl -i http://localhost:4000/health
```

### Inspect the running container

```bash
docker inspect docker-cicd-container
```

## Screenshots

The `screenshots/` directory contains evidence of the project implementation, including:

- Dockerfile configuration.
- Docker and CI/CD environment versions.
- Container execution.
- Application running locally.
- Application running through a browser.
- Azure server verification.
- Deployment commands.
- GitHub Actions workflow execution.

These screenshots document the implementation and verification stages of the project.

## Learning Outcomes

Through this project, I gained practical experience with:

- Building and testing a Node.js application.
- Managing application dependencies using NPM.
- Creating production-oriented Docker images.
- Running containers as non-root users.
- Managing containers with Docker Compose.
- Using Git and GitHub for version control.
- Building automated CI/CD pipelines with GitHub Actions.
- Publishing versioned Docker images to GHCR.
- Configuring secure SSH-based deployments.
- Deploying applications on Microsoft Azure.
- Implementing automated application health checks.
- Understanding deployment failures and rollback strategies.
- Verifying successful and unsuccessful deployment scenarios.

## Final Project Status

**Project:** Docker CI/CD Pipeline with GitHub Actions, GHCR and Azure

**Status:** Implementation completed and rollback tested.

The final restoration commit was pushed to the `main` branch, and the GitHub Actions build-and-push and deploy-to-Azure jobs completed successfully.

This project demonstrates an end-to-end automated container deployment workflow with health verification and automatic rollback.

---

**Developed by:** Mufiz Shaikh

**GitHub Repository:** [Mufiz2004/docker-cicd-project](https://github.com/Mufiz2004/docker-cicd-project)

