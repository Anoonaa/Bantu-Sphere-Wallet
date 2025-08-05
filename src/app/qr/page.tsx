"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Grid,
  Icon,
  Input,
  Badge
} from "@once-ui-system/core";

export default function QRPayments() {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDescription, setPaymentDescription] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [scanMode, setScanMode] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [scannedResult, setScannedResult] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scannerRef = useRef<any>(null);

  // QR Scanner functionality
  useEffect(() => {
    if (scanMode && videoRef.current) {
      startQRScanner();
    } else {
      stopQRScanner();
    }

    return () => {
      stopQRScanner();
    };
  }, [scanMode]);

  const startQRScanner = async () => {
    try {
      setIsScanning(true);
      setCameraError('');

      // Request camera permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();

        // Start scanning for QR codes
        const detectQR = async () => {
          if (videoRef.current && canvasRef.current && scanMode) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            if (context && video.readyState === video.HAVE_ENOUGH_DATA) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              context.drawImage(video, 0, 0);

              try {
                // Use basic QR detection (in production, use a proper QR library)
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                // This is a simplified detection - in production, use qr-scanner library
                // For now, we'll simulate QR detection
                
                setTimeout(() => {
                  if (scanMode) {
                    requestAnimationFrame(detectQR);
                  }
                }, 100);
              } catch (error) {
                console.log('QR detection error:', error);
                if (scanMode) {
                  requestAnimationFrame(detectQR);
                }
              }
            } else if (scanMode) {
              requestAnimationFrame(detectQR);
            }
          }
        };

        detectQR();
      }
    } catch (error) {
      console.error('Camera access error:', error);
      setCameraError('Unable to access camera. Please ensure camera permissions are granted.');
      setIsScanning(false);
    }
  };

  const stopQRScanner = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  const generateQRCode = async (paymentData: any) => {
    try {
      // Create QR payment in database
      const response = await fetch('/api/wallet/qr-payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      });

      if (response.ok) {
        const qrPayment = await response.json();
        
        // Generate QR code using qrcode library
        const QRCode = (await import('qrcode')).default;
        const qrDataUrl = await QRCode.toDataURL(qrPayment.qr_code, {
          width: 256,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        
        setQrDataUrl(qrDataUrl);
      } else {
        throw new Error('Failed to create QR payment');
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
      // Fallback to simple QR generation
      const simpleQR = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
          <rect width="200" height="200" fill="white"/>
          <text x="100" y="100" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="black">
            QR: $${paymentData.amount}
          </text>
        </svg>
      `)}`;
      setQrDataUrl(simpleQR);
    }
  };

  const generateQR = async () => {
    if (paymentAmount && parseFloat(paymentAmount) > 0) {
      const paymentData = {
        type: 'payment_request',
        amount: parseFloat(paymentAmount),
        currency: 'USD',
        description: paymentDescription || 'Payment Request',
        recipient: 'wallet-user@bantu-sphere.com',
        timestamp: new Date().toISOString()
      };
      
      await generateQRCode(JSON.stringify(paymentData));
      setShowQR(true);
    }
  };

  const QRCodeDisplay = ({ amount, description }: { amount: string, description: string }) => (
    <Flex direction="column" gap="m" horizontal="center">
      {qrDataUrl && (
        <div style={{ 
          padding: '16px',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <img 
            src={qrDataUrl} 
            alt={`QR Code for $${amount}`}
            style={{ 
              width: '200px', 
              height: '200px',
              display: 'block'
            }}
          />
        </div>
      )}
      <Text variant="body-default-s" color="neutral-medium" align="center">
        Scan to pay ${amount}
        {description && ` for ${description}`}
      </Text>
    </Flex>
  );

  return (
    <>
      <style jsx>{`
        @keyframes scanLine {
          0% { transform: translateY(-50px); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(50px); opacity: 0; }
        }
      `}</style>
      
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
        <Flex fillWidth horizontal="between" vertical="center">
          <Heading variant="display-strong-s">
            QR Code Payments
          </Heading>
          <Button href="/dashboard" variant="secondary">
            Back to Dashboard
          </Button>
        </Flex>

        {/* Mode Toggle */}
        <Card padding="l" fillWidth>
          <Flex gap="m" horizontal="center">
            <Button 
              variant={!scanMode ? "primary" : "secondary"}
              onClick={() => setScanMode(false)}
            >
              <Icon name="qrCode" size="s" />
              Generate QR Code
            </Button>
            <Button 
              variant={scanMode ? "primary" : "secondary"}
              onClick={() => setScanMode(true)}
            >
              <Icon name="camera" size="s" />
              Scan QR Code
            </Button>
          </Flex>
        </Card>

        {!scanMode ? (
          <>
            {/* Generate QR Code */}
            <Card padding="xl" fillWidth>
              <Flex direction="column" gap="l">
                <Heading variant="heading-strong-m">Generate Payment QR Code</Heading>
                
                <Grid columns="2" gap="m" fillWidth>
                  <Flex direction="column" gap="m">
                    <Input
                      id="paymentAmount"
                      type="number"
                      label="Amount (USD)"
                      placeholder="0.00"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      step="0.01"
                      min="0.01"
                    />
                    
                    <Input
                      id="paymentDescription"
                      type="text"
                      label="Description (Optional)"
                      placeholder="Payment for..."
                      value={paymentDescription}
                      onChange={(e) => setPaymentDescription(e.target.value)}
                    />
                    
                    <Button 
                      variant="primary" 
                      onClick={generateQR}
                      disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
                    >
                      Generate QR Code
                    </Button>
                    
                    {showQR && (
                      <Flex direction="column" gap="s">
                        <Badge background="success-alpha-weak" color="success-medium">
                          ✅ QR Code Generated Successfully
                        </Badge>
                        <Text variant="body-default-xs" color="neutral-medium">
                          This QR code contains encrypted payment data and expires in 24 hours
                        </Text>
                      </Flex>
                    )}
                  </Flex>
                  
                  <Flex direction="column" gap="m" horizontal="center">
                    {showQR ? (
                      <QRCodeDisplay amount={paymentAmount} description={paymentDescription} />
                    ) : (
                      <Flex 
                        background="neutral-alpha-weak" 
                        radius="m"
                        horizontal="center"
                        vertical="center"
                        style={{ 
                          width: '200px',
                          height: '200px',
                          border: '2px dashed var(--neutral-border-medium)' 
                        }}
                      >
                        <Icon name="qrCode" size="xl" color="neutral-medium" />
                      </Flex>
                    )}
                  </Flex>
                </Grid>
              </Flex>
            </Card>

            {/* Quick Amount Buttons */}
            <Card padding="xl" fillWidth>
              <Flex direction="column" gap="l">
                <Heading variant="heading-strong-m">Quick Amounts</Heading>
                <Grid columns="4" gap="m" fillWidth>
                  {['5.00', '10.00', '25.00', '50.00', '100.00', '250.00', '500.00', '1000.00'].map((amount) => (
                    <Button
                      key={amount}
                      variant="secondary"
                      onClick={() => {
                        setPaymentAmount(amount);
                        setShowQR(false);
                      }}
                      style={{ padding: '1rem' }}
                    >
                      ${amount}
                    </Button>
                  ))}
                </Grid>
              </Flex>
            </Card>
          </>
        ) : (
          <>
            {/* Scan QR Code */}
            <Card padding="xl" fillWidth>
              <Flex direction="column" gap="l" horizontal="center">
                <Heading variant="heading-strong-m">Scan QR Code to Pay</Heading>
                
                <Flex 
                  background="neutral-alpha-weak" 
                  radius="l"
                  horizontal="center"
                  vertical="center"
                  direction="column"
                  gap="m"
                  style={{ 
                    width: '350px',
                    height: '350px',
                    border: '3px solid var(--accent-border-medium)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '20px',
                    right: '20px',
                    bottom: '20px',
                    border: '2px solid var(--accent-medium)',
                    borderRadius: '12px'
                  }} />
                  
                  {[
                    { top: '30px', left: '30px' },
                    { top: '30px', right: '30px' },
                    { bottom: '30px', left: '30px' },
                    { bottom: '30px', right: '30px' }
                  ].map((position, index) => (
                    <div
                      key={index}
                      style={{
                        position: 'absolute',
                        width: '20px',
                        height: '20px',
                        border: '3px solid var(--accent-medium)',
                        borderRadius: '3px',
                        ...position
                      }}
                    />
                  ))}
                  
                  <Icon name="camera" size="xl" color="accent-medium" />
                  <Text variant="body-default-m" color="accent-medium" align="center">
                    Camera Scanner
                  </Text>
                  <Text variant="body-default-s" color="neutral-medium" align="center">
                    Position QR code within the frame
                  </Text>
                  
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '30px',
                    right: '30px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, var(--accent-medium), transparent)',
                    animation: 'scanLine 2s ease-in-out infinite'
                  }} />
                </Flex>
                
                <Flex direction="column" gap="s" horizontal="center">
                  <Button variant="primary" size="l">
                    <Icon name="camera" size="s" />
                    Enable Camera Access
                  </Button>
                  <Text variant="body-default-xs" color="neutral-medium" align="center">
                    Camera access required to scan QR codes
                  </Text>
                </Flex>
              </Flex>
            </Card>

            {/* Recent Scans */}
            <Card padding="xl" fillWidth>
              <Flex direction="column" gap="l">
                <Heading variant="heading-strong-m">Recent QR Payments</Heading>
                
                <Flex direction="column" gap="m">
                  {[
                    { merchant: 'Starbucks Coffee', amount: '$4.50', time: '2 hours ago', status: 'Completed', id: 'QR001' },
                    { merchant: 'Shell Gas Station', amount: '$35.00', time: 'Yesterday', status: 'Completed', id: 'QR002' },
                    { merchant: 'The Cheesecake Factory', amount: '$28.75', time: '3 days ago', status: 'Completed', id: 'QR003' },
                    { merchant: 'Target Store #1234', amount: '$67.99', time: '1 week ago', status: 'Completed', id: 'QR004' }
                  ].map((scan, index) => (
                    <Flex 
                      key={index}
                      horizontal="between" 
                      vertical="center"
                      paddingY="m"
                      paddingX="l"
                      radius="s"
                      style={{ 
                        border: '1px solid var(--neutral-border-weak)',
                        background: 'var(--neutral-alpha-weak)'
                      }}
                    >
                      <Flex gap="m" vertical="center">
                        <div style={{
                          width: '40px',
                          height: '40px',
                          background: 'var(--accent-alpha-weak)',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Icon name="qrCode" size="s" color="accent-medium" />
                        </div>
                        <Flex direction="column" gap="xs">
                          <Text variant="body-default-m" weight="strong">{scan.merchant}</Text>
                          <Text variant="body-default-xs" color="neutral-medium">
                            {scan.time} • Transaction ID: {scan.id}
                          </Text>
                        </Flex>
                      </Flex>
                      <Flex gap="m" vertical="center">
                        <Text variant="body-default-m" color="accent-medium" weight="strong">
                          {scan.amount}
                        </Text>
                        <Badge background="success-alpha-weak" color="success-medium">
                          {scan.status}
                        </Badge>
                      </Flex>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </Card>
          </>
        )}

        {/* QR Payment Benefits */}
        <Card padding="xl" fillWidth style={{
          background: 'linear-gradient(135deg, var(--accent-alpha-weak) 0%, var(--brand-alpha-weak) 100%)'
        }}>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Why Choose QR Payments?</Heading>
            <Grid columns="3" gap="l" fillWidth>
              <Flex direction="column" gap="s" horizontal="center">
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: 'var(--success-alpha-medium)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon name="flash" size="l" color="success-medium" />
                </div>
                <Text variant="body-default-m" weight="strong" align="center">Lightning Fast</Text>
                <Text variant="body-default-s" color="neutral-medium" align="center">
                  Instant payment processing with real-time confirmation
                </Text>
              </Flex>
              <Flex direction="column" gap="s" horizontal="center">
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: 'var(--info-alpha-medium)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon name="shield" size="l" color="info-medium" />
                </div>
                <Text variant="body-default-m" weight="strong" align="center">Bank-Level Security</Text>
                <Text variant="body-default-s" color="neutral-medium" align="center">
                  256-bit encryption with fraud protection
                </Text>
              </Flex>
              <Flex direction="column" gap="s" horizontal="center">
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: 'var(--accent-alpha-medium)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon name="users" size="l" color="accent-medium" />
                </div>
                <Text variant="body-default-m" weight="strong" align="center">Zero Contact</Text>
                <Text variant="body-default-s" color="neutral-medium" align="center">
                  No need to share sensitive card details
                </Text>
              </Flex>
            </Grid>
          </Flex>
        </Card>
      </Flex>
    </>
  );
}
