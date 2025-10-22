# Render Deployment Guide

This guide will help you deploy your CipherStudio backend to Render.

## Prerequisites

1. **GitHub Repository**: Your code should be pushed to a GitHub repository
2. **MongoDB Atlas Account**: For database hosting (free tier available)
3. **Render Account**: Sign up at [render.com](https://render.com)

## Step 1: Database Setup (MongoDB Atlas)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Create a database user with read/write permissions
4. Whitelist all IP addresses (0.0.0.0/0) for Render
5. Get your connection string (it will look like: `mongodb+srv://username:password@cluster.mongodb.net/react-ide`)

## Step 2: Deploy to Render

### Option A: Using render.yaml (Recommended)

1. Push your code to GitHub (make sure `render.yaml` is included)
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Render will automatically detect the `render.yaml` configuration
6. Click "Create Web Service"

### Option B: Manual Configuration

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure the following settings:
   - **Name**: `cipherstudio-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: `Free`

## Step 3: Environment Variables

In your Render service dashboard, go to "Environment" tab and add:

```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/react-ide
JWT_SECRET=your-super-secure-jwt-secret-key-here
JWT_EXPIRE=7d
FRONTEND_URL=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Important Notes:**
- Replace `MONGODB_URI` with your actual MongoDB Atlas connection string
- Generate a strong, random `JWT_SECRET` (use a password generator)
- Update `FRONTEND_URL` to your deployed frontend URL
- Render automatically sets `PORT=10000`, but it's good to be explicit

## Step 4: Health Check

Render will automatically use the `/health` endpoint for health checks. Your service should be accessible at:
`https://your-service-name.onrender.com/health`

## Step 5: Custom Domain (Optional)

1. In your Render service dashboard, go to "Settings"
2. Scroll to "Custom Domains"
3. Add your domain and follow the DNS configuration instructions

## Troubleshooting

### Common Issues:

1. **Build Failures**: Check that all dependencies are in `package.json`
2. **Database Connection**: Verify MongoDB Atlas IP whitelist includes Render's IPs
3. **CORS Issues**: Update `FRONTEND_URL` environment variable
4. **Memory Issues**: Consider upgrading to a paid plan if hitting memory limits

### Logs:

- Check the "Logs" tab in your Render dashboard for detailed error messages
- Use `console.log()` statements for debugging (they appear in logs)

## Security Considerations

1. **JWT Secret**: Use a strong, random secret (32+ characters)
2. **Database**: Use MongoDB Atlas with proper user permissions
3. **CORS**: Only allow your frontend domain
4. **Rate Limiting**: Already configured in the code
5. **Helmet**: Security headers are already configured

## Monitoring

- Render provides basic monitoring on the free tier
- Check the "Metrics" tab for performance data
- Set up uptime monitoring for production use

## Cost

- **Free Tier**: 750 hours/month, sleeps after 15 minutes of inactivity
- **Paid Plans**: Start at $7/month for always-on service

## Next Steps

1. Deploy your frontend and update the `FRONTEND_URL` environment variable
2. Test all API endpoints
3. Set up monitoring and alerts
4. Consider implementing CI/CD for automatic deployments

## Support

- [Render Documentation](https://render.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- Check your service logs for specific error messages
