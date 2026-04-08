# Docker Deployment Guide - Simple HTTP Server

## Overview

This document provides instructions for building and running the Simple HTTP Server application in a Docker container.

## Application Details

- **Service Name**: simple-http-server
- **Description**: Simple Node.js HTTP server that responds with 'Hello World!' to all requests
- **Runtime**: Node.js 18.20.8
- **Base Image**: Amazon Linux 2023
- **Port**: 3000 (HTTP)

## Prerequisites

- Docker installed and running
- Access to public.ecr.aws/amazonlinux/amazonlinux:2023 base image

## Building the Docker Image

Build the Docker image from the repository root:

```bash
docker build -t simple-http-server:latest .
```

## Running the Container

### Basic Run

Start the container with default settings:

```bash
docker run -d -p 3000:3000 --name simple-http-server simple-http-server:latest
```

### Run with Custom Port

Override the default port using the `PORT` environment variable:

```bash
docker run -d -p 8080:8080 -e PORT=8080 --name simple-http-server simple-http-server:latest
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `3000` | Port number for the HTTP server to listen on |

**Note**: The `HOSTNAME` environment variable is not configurable as the server is configured to listen on all interfaces (0.0.0.0) for container compatibility.

## Exposed Ports

| Port | Protocol | Description |
|------|----------|-------------|
| 3000 | HTTP | HTTP server port |

## Testing the Application

Once the container is running, test the application:

```bash
# Using curl
curl http://localhost:3000

# Expected response:
# Hello World!
```

Or open your browser and navigate to: `http://localhost:3000`

## Container Management

### View Logs

```bash
docker logs simple-http-server
```

### View Running Containers

```bash
docker ps
```

### Stop the Container

```bash
docker stop simple-http-server
```

### Remove the Container

```bash
docker rm simple-http-server
```

### Remove the Image

```bash
docker rmi simple-http-server:latest
```

## Security Considerations

### Non-Root User

The application runs as a non-root user (`appuser`) inside the container for enhanced security.

### Secrets Management

This application does not require any secrets or credentials. If you need to add sensitive configuration in the future:

- **For Amazon ECS**: Use [AWS Secrets Manager integration](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/secrets-envvar-secrets-manager.html) to inject secrets as environment variables
- **For Amazon EKS**: Use [AWS Secrets Manager or KMS encryption](https://docs.aws.amazon.com/eks/latest/userguide/security-k8s.html) for secret management

**⚠️ Never hardcode secrets in the Dockerfile or source code.**

## Deployment to AWS

### Amazon ECS (Elastic Container Service)

1. **Push image to Amazon ECR**:
   ```bash
   aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<region>.amazonaws.com
   docker tag simple-http-server:latest <account-id>.dkr.ecr.<region>.amazonaws.com/simple-http-server:latest
   docker push <account-id>.dkr.ecr.<region>.amazonaws.com/simple-http-server:latest
   ```

2. **Create ECS Task Definition** with:
   - Container port: 3000
   - Environment variables: `PORT` (optional)
   - Health check: HTTP GET on port 3000

3. **Create ECS Service** with appropriate load balancer configuration

### Amazon EKS (Elastic Kubernetes Service)

1. **Push image to Amazon ECR** (same as above)

2. **Create Kubernetes Deployment**:
   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: simple-http-server
   spec:
     replicas: 2
     selector:
       matchLabels:
         app: simple-http-server
     template:
       metadata:
         labels:
           app: simple-http-server
       spec:
         containers:
         - name: simple-http-server
           image: <account-id>.dkr.ecr.<region>.amazonaws.com/simple-http-server:latest
           ports:
           - containerPort: 3000
           env:
           - name: PORT
             value: "3000"
   ```

3. **Create Kubernetes Service**:
   ```yaml
   apiVersion: v1
   kind: Service
   metadata:
     name: simple-http-server
   spec:
     type: LoadBalancer
     ports:
     - port: 80
       targetPort: 3000
     selector:
       app: simple-http-server
   ```

## Troubleshooting

### Container Exits Immediately

Check the logs:
```bash
docker logs simple-http-server
```

### Port Already in Use

If port 3000 is already in use on your host, map to a different port:
```bash
docker run -d -p 8080:3000 --name simple-http-server simple-http-server:latest
```

### Cannot Connect to Container

Ensure the port mapping is correct and the container is running:
```bash
docker ps
docker logs simple-http-server
```

### Health Check Failures

The application should respond immediately on port 3000. If health checks fail:
1. Verify the container is running: `docker ps`
2. Check logs for errors: `docker logs simple-http-server`
3. Test connectivity: `curl http://localhost:3000`

## Application Architecture

- **Stateless**: No persistent storage required
- **No External Dependencies**: Application runs standalone without database or external services
- **Logging**: All logs are sent to stdout/stderr for container compatibility
- **Health**: Application is healthy when it responds to HTTP requests on port 3000

## Performance Considerations

- **Resource Limits**: Consider setting CPU and memory limits in production
- **Scaling**: Application is stateless and can be horizontally scaled
- **Load Balancing**: Use AWS Application Load Balancer (ALB) for distributing traffic

## Support

For issues related to:
- **Application code**: Review the source code in `index.js`
- **Docker build**: Check the `Dockerfile` and build logs
- **AWS deployment**: Refer to AWS ECS/EKS documentation
