# Docker CI/CD Project

A containerized Node.js application with an automated CI/CD pipeline using GitHub Actions and GitHub Container Registry (GHCR), deployed on an Ubuntu virtual machine hosted on Microsoft Azure.

## Table of Contents

- [Project Overview](#project-overview)
- [Project Objectives](#project-objectives)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Repository Structure](#repository-structure)
- [Application Features](#application-features)
- [Prerequisites](#prerequisites)
- [Local Installation and Setup](#local-installation-and-setup)
- [Docker Configuration](#docker-configuration)
- [GitHub Actions CI/CD Pipeline](#github-actions-cicd-pipeline)
- [GitHub Container Registry](#github-container-registry)
- [Deployment on Azure Ubuntu VM](#deployment-on-azure-ubuntu-vm)
- [Application Verification](#application-verification)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)

## Project Overview

This project demonstrates how to containerize a Node.js application using Docker and automate Docker image building and publishing through GitHub Actions.

Whenever code is pushed to the `main` branch, GitHub Actions automatically:

1. Checks out the source code.
2. Authenticates with GitHub Container Registry.
3. Builds the Docker image.
4. Publishes the image to GHCR.

The published Docker image is then pulled onto an Azure Ubuntu virtual machine and deployed using Docker Compose.

## Project Objectives

- Develop a Node.js application using Express.js.
- Manage application dependencies using NPM.
- Create a Dockerfile to containerize the application.
- Use Docker Compose to manage the application container.
- Store source code in GitHub.
- Automate Docker image building and publishing using GitHub Actions.
- Store Docker images in GitHub Container Registry.
- Deploy the containerized application on an Azure Ubuntu VM.
- Verify application availability through a web browser and health-check endpoint.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js 24 | JavaScript runtime |
| Express.js | Web application framework |
| NPM | Dependency management |
| Git | Version control |
| GitHub | Source code hosting |
| Docker Engine | Containerization |
| Docker Compose | Container management |
| GitHub Actions | CI/CD automation |
| GitHub Container Registry | Docker image storage |
| Microsoft Azure | Cloud infrastructure |
| Ubuntu | Server operating system |

## Project Architecture

The project follows this workflow:

```text
              Developer
                  |
                  v
           GitHub Repository
                  |
             Push to main
                  |
                  v
          GitHub Actions
                  |
          Checkout Source
                  |
                  v
          Build Docker Image
                  |
                  v
       GitHub Container Registry
                  |
            Publish Image
                  |
                  v
          Azure Ubuntu VM
                  |
             Docker Pull
                  |
                  v
            Docker Compose
                  |
                  v
          Running Container
                  |
                  v
           Node.js Application
                  |
                  v
          Browser - Port 4000
```

### Architecture Explanation

**1. Developer**

The developer writes application code and pushes changes to the GitHub repository.

**2. GitHub Repository**

GitHub stores the application source code, Docker configurations and GitHub Actions workflow.

**3. GitHub Actions**

A workflow automatically starts whenever code is pushed to the `main` branch.

**4. Docker Image Build**

GitHub Actions builds the Docker image using the project's Dockerfile.

**5. GitHub Container Registry**

The generated Docker image is published to GHCR.

**6. Azure Ubuntu VM**

The Azure virtual machine pulls the published Docker image.

**7. Docker Compose**

Docker Compose starts and manages the application container.

**8. Running Application**

The Node.js application becomes accessible through the Azure VM's public IP address on port 4000.

> Note: The current pipeline automates image building and publishing. Pulling the image and deploying it on the Azure VM are separate manual operations.

## Repository Structure

```text
docker-cicd-project/
│
├── .github/
│   └── workflows/
│       └── docker-publish.yml
│
├── index.js
├── package.json
├── package-lock.json
│
├── Dockerfile
├── .dockerignore
├── compose.yaml
├── .gitignore
│
└── README.md
```

### Important Files

| File | Description |
|---|---|
| `index.js` | Main Node.js application |
| `package.json` | Project information and dependencies |
| `package-lock.json` | Dependency version lockfile |
| `Dockerfile` | Instructions for building the Docker image |
| `.dockerignore` | Excludes unnecessary files from the Docker build context |
| `compose.yaml` | Defines the application container |
| `docker-publish.yml` | GitHub Actions CI/CD workflow |
| `README.md` | Project documentation |

## Application Features

The application uses Express.js and provides two endpoints.

### Home Endpoint

```http
GET /
```

Response:

```text
Welcome to our Docker CI/CD Project - Automated CI/CD Test!
```

### Health Check Endpoint

```http
GET /health
```

Response:

```json
{
  "status": "OK",
  "message": "Application is healthy"
}
```

The health endpoint can be used to verify that the application is responding correctly.

## Prerequisites

The following tools are required:

- Ubuntu Linux environment
- Node.js and NPM
- Git
- Docker Engine
- Docker Compose
- GitHub account
- Microsoft Azure account
- GitHub Container Registry access

## Local Installation and Setup

### Step 1: Update Ubuntu

```bash
sudo apt update
sudo apt upgrade -y
```

### Step 2: Verify Node.js and NPM

```bash
node --version
npm --version
```

### Step 3: Verify Git

```bash
git --version
```

### Step 4: Clone the repository

```bash
git clone https://github.com/Mufiz2004/docker-cicd-project.git
```

### Step 5: Enter the project directory

```bash
cd docker-cicd-project
```

### Step 6: Install dependencies

```bash
npm install
```

### Step 7: Start the application locally

```bash
npm start
```

The application listens on port 3000 by default when no `PORT` environment variable is provided.

Test the application:

```bash
curl http://localhost:3000/
```

Test the health endpoint:

```bash
curl http://localhost:3000/health
```

## Docker Configuration

### Dockerfile

The project uses the following Dockerfile:

```dockerfile
FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### Dockerfile Explanation

| Instruction | Purpose |
|---|---|
| `FROM node:24-alpine` | Uses Node.js 24 Alpine base image |
| `WORKDIR /app` | Sets the working directory |
| `COPY package*.json ./` | Copies dependency manifests |
| `RUN npm install` | Installs application dependencies |
| `COPY . .` | Copies application source code |
| `EXPOSE 3000` | Documents the default container port |
| `CMD ["npm", "start"]` | Starts the application |

### .dockerignore

```text
node_modules/
.git/
.gitignore
npm-debug.log
```

This prevents unnecessary files from being included in the Docker build context.

### Build the Docker Image

```bash
sudo docker build -t docker-cicd-project .
```

### View Docker Images

```bash
sudo docker images
```

### Run the Docker Container Locally

```bash
sudo docker run -d \
  --name docker-cicd-container \
  -p 4000:4000 \
  -e PORT=4000 \
  docker-cicd-project
```

### Check Running Containers

```bash
sudo docker ps
```

### View Container Logs

```bash
sudo docker logs docker-cicd-container
```

### Stop the Container

```bash
sudo docker stop docker-cicd-container
```

### Remove the Container

```bash
sudo docker rm docker-cicd-container
```

## Docker Compose Configuration

The project uses `compose.yaml`:

```yaml
services:
  app:
    image: ghcr.io/mufiz2004/docker-cicd-project:latest
    container_name: docker-cicd-container
    ports:
      - "4000:4000"
    environment:
      - PORT=4000
    restart: unless-stopped
```

### Configuration Explanation

- `services`: Defines the application service.
- `app`: Application service name.
- `image`: Docker image hosted on GHCR.
- `container_name`: Defines the container name.
- `ports`: Maps host port 4000 to container port 4000.
- `environment`: Sets the application port to 4000.
- `restart`: Automatically restarts the container unless explicitly stopped.

### Validate Compose Configuration

```bash
sudo docker compose config
```

### Start the Application

```bash
sudo docker compose up -d
```

### View Running Services

```bash
sudo docker compose ps
```

### View Logs

```bash
sudo docker compose logs -f
```

### Stop the Application

```bash
sudo docker compose down
```

## GitHub Actions CI/CD Pipeline

The project uses GitHub Actions to automate Docker image building and publishing.

Workflow location:

```text
.github/workflows/docker-publish.yml
```

### Workflow Configuration

```yaml
name: Docker CI/CD Pipeline

on:
  push:
    branches:
      - main

jobs:
  build-and-push:
    runs-on: ubuntu-latest

    permissions:
      contents: read
      packages: write

    steps:
      - name: Checkout source code
        uses: actions/checkout@v4

      - name: Login to GitHub Container Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Build and push Docker image
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ghcr.io/mufiz2004/docker-cicd-project:latest
```

### Workflow Explanation

**Trigger**

```yaml
on:
  push:
    branches:
      - main
```

The pipeline automatically starts when changes are pushed to the `main` branch.

**Runner**

```yaml
runs-on: ubuntu-latest
```

GitHub provides an Ubuntu runner to execute the workflow.

**Permissions**

```yaml
permissions:
  contents: read
  packages: write
```

These permissions allow the workflow to read repository contents and publish packages.

**Checkout**

```yaml
uses: actions/checkout@v4
```

Downloads the repository source code into the GitHub Actions runner.

**Registry Authentication**

```yaml
uses: docker/login-action@v3
```

Authenticates with GHCR using the automatically provided `GITHUB_TOKEN`.

**Build and Push**

```yaml
uses: docker/build-push-action@v6
```

Builds the Docker image and publishes it to GHCR.

### Push Changes to GitHub

```bash
git add .
git commit -m "Update Docker CI/CD project"
git push origin main
```

After pushing, navigate to the repository's Actions tab to monitor the pipeline.

## GitHub Container Registry

The project publishes its Docker image to GitHub Container Registry.

Image:

```text
ghcr.io/mufiz2004/docker-cicd-project:latest
```

### Pull the Docker Image

```bash
sudo docker pull ghcr.io/mufiz2004/docker-cicd-project:latest
```

### Verify the Image

```bash
sudo docker images
```

### Registry Information

- Registry: GitHub Container Registry
- Registry URL: `ghcr.io`
- Image owner: `mufiz2004`
- Image name: `docker-cicd-project`
- Image tag: `latest`

If the package is private, authenticate before pulling:

```bash
echo "$GHCR_TOKEN" | sudo docker login ghcr.io \
  -u YOUR_GITHUB_USERNAME --password-stdin
```

Use a suitable GitHub Personal Access Token with package read access. Never commit tokens to the repository.

## Deployment on Azure Ubuntu VM

The application is deployed on a Microsoft Azure Ubuntu virtual machine.

### Step 1: Connect to the Azure VM

Connect using SSH:

```bash
ssh ubuntu@YOUR_VM_PUBLIC_IP
```

### Step 2: Verify Docker

```bash
sudo docker --version
sudo docker compose version
```

### Step 3: Navigate to the project directory

```bash
cd ~/docker-cicd-project
```

### Step 4: Pull the Latest Image

```bash
sudo docker pull ghcr.io/mufiz2004/docker-cicd-project:latest
```

### Step 5: Validate Docker Compose

```bash
sudo docker compose config
```

### Step 6: Start the Application

```bash
sudo docker compose up -d
```

### Step 7: Verify Container Status

```bash
sudo docker ps
```

Expected container name:

```text
docker-cicd-container
```

### Step 8: Check Application Logs

```bash
sudo docker logs docker-cicd-container
```

### Step 9: Configure Azure Network Security Group

Allow inbound traffic for the application.

| Setting | Value |
|---|---|
| Source | Your IP address (recommended) |
| Source port | `*` |
| Destination | Any |
| Destination port | `4000` |
| Protocol | TCP |
| Action | Allow |
| Priority | Appropriate unused priority |
| Name | Allow-Application-Port-4000 |

For a public demonstration, access can be opened more broadly if necessary, but restricting the source IP is safer.

### Step 10: Open the Application

```text
http://YOUR_VM_PUBLIC_IP:4000
```

Health check:

```text
http://YOUR_VM_PUBLIC_IP:4000/health
```

## Application Verification

### Verify the Home Page

```bash
curl http://localhost:4000/
```

### Verify the Health Endpoint

```bash
curl http://localhost:4000/health
```

Expected response:

```json
{
  "status": "OK",
  "message": "Application is healthy"
}
```

### Verify Docker Compose

```bash
sudo docker compose ps
```

### Verify Container Logs

```bash
sudo docker compose logs app
```

## Troubleshooting

The following commands help diagnose common issues.

### 1. Application Not Accessible in Browser

Check:

```bash
sudo docker ps
sudo docker logs docker-cicd-container
```

Verify that the Azure Network Security Group allows inbound TCP traffic on port 4000.

### 2. Container Not Running

Check:

```bash
sudo docker ps -a
sudo docker logs docker-cicd-container
```

Restart:

```bash
sudo docker compose up -d
```

### 3. Docker Image Pull Failure

Check GHCR authentication:

```bash
sudo docker login ghcr.io
```

Retry:

```bash
sudo docker pull ghcr.io/mufiz2004/docker-cicd-project:latest
```

For private packages, ensure the account has permission to read the package.

### 4. Docker Compose Configuration Errors

Validate:

```bash
sudo docker compose config
```

Check the YAML indentation and configuration.

### 5. Port Already in Use

Check:

```bash
sudo ss -lntp | grep :4000
```

Identify the process using the port before making changes.

### 6. Application Returns Connection Refused

Check:

```bash
sudo docker logs docker-cicd-container
```

Verify that the application is listening on `0.0.0.0` and that the Compose environment sets `PORT=4000`.

### 7. GitHub Actions Pipeline Failure

Navigate to:

```text
GitHub Repository → Actions → Docker CI/CD Pipeline
```

Inspect the failed job and its step logs.

Check repository permissions, workflow configuration and package publishing permissions.

### 8. Updated Image Not Visible After Deployment

Pull the latest image and recreate the container:

```bash
sudo docker compose pull
sudo docker compose up -d
```

## Future Improvements

Possible improvements to this project include:

- Automated deployment to Azure VM after successful image publishing.
- Docker image version tagging instead of relying only on `latest`.
- Automated application testing in the CI pipeline.
- Docker container health checks.
- HTTPS configuration using Nginx and SSL certificates.
- Monitoring and logging integration.
- Infrastructure provisioning using Terraform.

## Project Repository

GitHub: https://github.com/Mufiz2004/docker-cicd-project

Docker Image:

`ghcr.io/mufiz2004/docker-cicd-project:latest`

---

**Project Status:** Application deployed and accessible on Azure Ubuntu VM. GitHub Actions image build and publishing pipeline successfully configured.

**Developed by:** Mufiz Shaikh

**Project:** Docker CI/CD Automation with GitHub Actions and GHCR
