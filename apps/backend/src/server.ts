import express from 'express'
import cors from 'cors'
import { errorHandler } from './middleware/error-handler'

// Import routes
import authRoutes from './modules/auth/auth.routes'
import vetRoutes from './modules/vets/vets.routes'
import ownerRoutes from './modules/owners/owners.routes'
import petRoutes from './modules/pets/pets.routes'
import consultationRoutes from './modules/consultations/consultations.routes'
import clinicalRecordRoutes from './modules/clinical-records/clinical-records.routes'
import prescriptionRoutes from './modules/prescriptions/prescriptions.routes'
import examRequestRoutes from './modules/exam-requests/exam-requests.routes'
import examResultRoutes from './modules/exam-results/exam-results.routes'
import profileRoutes from './modules/profiles/profile.routes'

const app = express()
const port = process.env.PORT || 8080

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Request logging middleware
app.use((req, res, next) => {
    const start = Date.now()

    res.on('finish', () => {
        const duration = Date.now() - start
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`)
    })

    next()
})

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/vets', vetRoutes)
app.use('/api/owners', ownerRoutes)
app.use('/api/pets', petRoutes)
app.use('/api/consultations', consultationRoutes)
app.use('/api/clinical-records', clinicalRecordRoutes)
app.use('/api/prescriptions', prescriptionRoutes)
app.use('/api/exam-requests', examRequestRoutes)
app.use('/api/exam-results', examResultRoutes)
app.use('/api/profile', profileRoutes)


// Error handler (must be last)
app.use(errorHandler)

app.listen(port, () => {
    console.log(`🚀 Server running on port ${port}`)
    console.log(`📍 Health check: http://localhost:${port}/health`)
})

export default app