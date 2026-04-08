# Docker Deployment Guide

## Overview

This document provides instructions for building and running the Simple Node.js HTTP Server application in a Docker container.

## Application Details

- **Service Name:** simple-http-server
- **Description:** Simple Node.js HTTP server that responds with 'Hello World!' to all requests
- **Base Image:** Amazon Linux 2023
- **Runtime:** Node.js 18
- **Exposed Port:** 3000

## Prerequisites

- Docker installed and running
- Access to the application source code

## Building the Docker Image

To build the Docker image, run the following command from the repository root:

```bash
docker build -t simple-http-server .
```

## Running the Container

### Basic Run

To run the container with default settings:

```bash
docker run -d -p 3000:3000 --name simple-http-server simple-http-server
```

### Run with Custom Configuration

You can customize the application behavior using environment variables:

```bash
docker run -d \
  -p 8080:8080 \
  -e APP_HOST=0.0.0.0 \
  -e PORT=8080 \
  --name simple-http-server \
  simple-http-server
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `APP_HOST` | No | `0.0.0.0` | Hostname or IP address for the server to bind to. Use `0.0.0.0` to listen on all interfaces (recommended for containers) |
| `PORT` | No | `3000` | Port number for the HTTP server to listen on |

## Testing the Application

Once the container is running, you can test it using:

### Using curl
```bash
curl http://localhost:3000
```

Expected response:
```
Hello World!
```

### Using a web browser
Navigate to: `http://localhost:3000`

## Container Management

### View Container Logs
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

### Start the Container
```bash
docker start simple-http-server
```

### Remove the Container
```bash
docker rm simple-http-server
```

## Security Considerations

### Non-Root User
The application runs as a non-root user (`appuser`) inside the container for enhanced security.

### Secret Management
This application does not require any secrets or credentials. If you need to add sensitive configuration in the future, consider using:

- **Amazon ECS:** Use [AWS Secrets Manager integration](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/secrets-envvar-secrets-manager.html) to inject secrets as environment variables
- **Amazon EKS:** Use [AWS Secrets Manager](https://docs.aws.amazon.com/eks/latest/userguide/security-k8s.html) or KMS encryption for secret management

## Deployment to AWS

### Amazon ECS

1. **Push the image to Amazon ECR:**
   ```bash
   aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<region>.amazonaws.com
   docker tag simple-http-server:latest <account-id>.dkr.ecr.<region>.amazonaws.com/simple-http-server:latest
   docker push <account-id>.dkr.ecr.<region>.amazonaws.com/simple-http-server:latest
   ```

2. **Create an ECS task definition** with the following container configuration:
   - Image: `<account-id>.dkr.ecr.<region>.amazonaws.com/simple-http-server:latest`
   - Port mappings: Container port 3000
   - Environment variables: Set `APP_HOST` and `PORT` as needed

3. **Create an ECS service** using the task definition

### Amazon EKS

1. **Push the image to Amazon ECR** (same as ECS step 1)

2. **Create a Kubernetes deployment:**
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
           - name: APP_HOST
             value: "0.0.0.0"
           - name: PORT
             value: "3000"
   ```

3. **Create a Kubernetes service:**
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
- Check logs: `docker logs simple-http-server`
- Verify the application code is correct
- Ensure Node.js is properly installed in the image

### Cannot Connect to Application
- Verify the container is running: `docker ps`
- Check port mapping is correct: `-p <host-port>:3000`
- Ensure `APP_HOST` is set to `0.0.0.0` (not `127.0.0.1`)
- Check firewall rules if running on a remote host

### Port Already in Use
- Error: `bind: address already in use`
- Solution: Use a different host port: `-p 8080:3000`
- Or stop the process using port 3000

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Amazon ECS Documentation](https://docs.aws.amazon.com/ecs/)
- [Amazon EKS Documentation](https://docs.aws.amazon.com/eks/)
- [Amazon ECR Documentation](https://docs.aws.amazon.com/ecr/)

## Support

For issues related to the containerization process, please refer to the AWS Transform documentation.
