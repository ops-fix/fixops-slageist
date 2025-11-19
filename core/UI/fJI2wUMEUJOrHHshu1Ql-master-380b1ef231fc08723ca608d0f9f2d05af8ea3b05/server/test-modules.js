console.log('Testing module imports...');

try {
  console.log('Importing express...');
  const express = require('express');
  console.log('✓ Express imported successfully');
} catch (error) {
  console.error('✗ Failed to import express:', error.message);
}

try {
  console.log('Importing cors...');
  const cors = require('cors');
  console.log('✓ Cors imported successfully');
} catch (error) {
  console.error('✗ Failed to import cors:', error.message);
}

try {
  console.log('Importing dotenv...');
  const dotenv = require('dotenv');
  console.log('✓ Dotenv imported successfully');
} catch (error) {
  console.error('✗ Failed to import dotenv:', error.message);
}

try {
  console.log('Importing http...');
  const http = require('http');
  console.log('✓ Http imported successfully');
} catch (error) {
  console.error('✗ Failed to import http:', error.message);
}

try {
  console.log('Importing socket.io...');
  const socketIo = require('socket.io');
  console.log('✓ Socket.io imported successfully');
} catch (error) {
  console.error('✗ Failed to import socket.io:', error.message);
}

try {
  console.log('Importing mongoose...');
  const mongoose = require('mongoose');
  console.log('✓ Mongoose imported successfully');
} catch (error) {
  console.error('✗ Failed to import mongoose:', error.message);
}

try {
  console.log('Importing jsonwebtoken...');
  const jwt = require('jsonwebtoken');
  console.log('✓ Jsonwebtoken imported successfully');
} catch (error) {
  console.error('✗ Failed to import jsonwebtoken:', error.message);
}

try {
  console.log('Importing bcryptjs...');
  const bcryptjs = require('bcryptjs');
  console.log('✓ Bcryptjs imported successfully');
} catch (error) {
  console.error('✗ Failed to import bcryptjs:', error.message);
}

try {
  console.log('Importing nodemailer...');
  const nodemailer = require('nodemailer');
  console.log('✓ Nodemailer imported successfully');
} catch (error) {
  console.error('✗ Failed to import nodemailer:', error.message);
}

try {
  console.log('Importing crypto...');
  const crypto = require('crypto');
  console.log('✓ Crypto imported successfully');
} catch (error) {
  console.error('✗ Failed to import crypto:', error.message);
}

console.log('Module import test completed.');