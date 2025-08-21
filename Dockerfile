# Use official Node.js image as the base
FROM node:18

# Set working directory inside the container
WORKDIR /app

# Copy package.json and install dependencies
COPY package.json ./
RUN npm install

# Copy application files
COPY index.js ./
COPY index.html ./

# Expose the port your app runs on
EXPOSE 3000

# Start the Node.js application
CMD ["node", "index.js"]