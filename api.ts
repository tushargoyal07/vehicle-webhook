import express, { Request, Response } from 'express';
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware to parse JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Store data in memory (replace with database in production)
interface VehicleData {
    vehicleNumber: string;
    time: string;
    weight: number;
    product: string;
    receivedAt: string;
}

let vehicleData: VehicleData[] = [];

// Health check endpoint
app.get('/', (req: Request, res: Response) => {
    res.json({
        message: 'Vehicle Data Webhook Server is running',
        totalRecords: vehicleData.length
    });
});

// Main webhook endpoint for receiving vehicle data
app.post('/webhook/vehicle-data', (req: Request, res: Response) => {
    try {
        const { vehicleNumber, time, weight, product } = req.body;

        // Validate required fields
        if (!vehicleNumber || !time || !weight || !product) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['vehicleNumber', 'time', 'weight', 'product'],
                received: req.body
            });
        }

        // Create data object
        const dataEntry = {
            vehicleNumber: vehicleNumber.toString().toUpperCase(),
            time: new Date(time).toISOString(),
            weight: parseFloat(weight),
            product: product.toString(),
            receivedAt: new Date().toISOString()
        };

        // Store the data
        vehicleData.push(dataEntry);

        console.log('New vehicle data received:', dataEntry);

        res.status(200).json({
            success: true,
            message: 'Data received successfully',
            data: dataEntry
        });

    } catch (error) {
        console.error('Error processing vehicle data:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Endpoint to retrieve all received data
app.get('/webhook/vehicle-data', (req: Request, res: Response) => {
    res.json({
        totalRecords: vehicleData.length,
        data: vehicleData
    });
});

// Endpoint to get latest N records
app.get('/webhook/vehicle-data/latest/:count?', (req: Request, res: Response) => {
    const count = parseInt(req.params.count) || 10;
    const latest = vehicleData.slice(-count);

    res.json({
        totalRecords: vehicleData.length,
        showing: latest.length,
        data: latest
    });
});

// Clear all data (for testing)
app.delete('/webhook/vehicle-data', (req: Request, res: Response) => {
    const count = vehicleData.length;
    vehicleData = [];

    res.json({
        success: true,
        message: `Cleared ${count} records`
    });
});

app.listen(PORT, () => {
    console.log(`Vehicle webhook server running on port ${PORT}`);
    console.log(`Webhook endpoint: http://localhost:${PORT}/webhook/vehicle-data`);
});

export default app;
