FROM node:18

# Create app directory
WORKDIR /usr/src/app
ENV NODE_OPTIONS="--max-old-space-size=4096"

# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
# where available (npm@5+)
# COPY package*.json ./

# RUN npm install
# If you are building your code for production
# RUN npm ci --only=production

# Bundle app source
COPY . .
RUN unzip node_modules.zip \
 && rm node_modules.zip
# RUN unzip /usr/src/app/node_modules.zip

EXPOSE 3001
CMD [ "node", "app.js" ]