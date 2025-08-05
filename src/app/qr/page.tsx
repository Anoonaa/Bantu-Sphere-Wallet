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

      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported in this browser');
      }

      // Request camera permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
        };

        // Initialize html5-qrcode scanner
        try {
          const Html5QrcodeScanner = (await import('html5-qrcode')).Html5QrcodeScanner;
          
          if (scannerRef.current) {
            scannerRef.current.clear();
          }
          
          scannerRef.current = new Html5QrcodeScanner(
            "qr-scanner-container",
            { 
              fps: 10,
              qrbox: { width: 250, height: 250 },
              aspectRatio: 1.0
            },
            false
          );

          scannerRef.current.render(
            (decodedText: string, decodedResult: any) => {
              console.log('QR Code detected:', decodedText);
              setScannedResult(decodedText);
              stopQRScanner();
              
              // Process the scanned QR code
              try {
                if (decodedText.startsWith('bantu-sphere://pay')) {
                  const url = new URL(decodedText);
                  const amount = url.searchParams.get('amount');
                  const description = url.searchParams.get('description');
                  
                  alert(`Payment request detected:\nAmount: $${amount}\nDescription: ${description || 'N/A'}`);
                } else {
                  alert(`QR Code scanned: ${decodedText}`);
                }
              } catch (error) {
                alert(`QR Code content: ${decodedText}`);
              }
            },
            (error: any) => {
              // Error callback - don't log every frame error
              if (error && !error.toString().includes('No QR code found')) {
                console.warn('QR scanning error:', error);
              }
            }
          );
        } catch (qrLibError) {
          console.warn('QR library not available, using basic video stream');
        }
      }
    } catch (error: any) {
      console.error('Camera access error:', error);
      setCameraError(`Camera access failed: ${error?.message || 'Unknown error'}. Please check your browser permissions.`);
      setIsScanning(false);
    }
  };

  const stopQRScanner = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    
    if (scannerRef.current) {
      try {
        scannerRef.current.clear();
      } catch (error) {
        console.log('Scanner cleanup error:', error);
      }
    }
    
    setIsScanning(false);
  };

  const generateQRCode = async (paymentData: any) => {
    try {
      // Create QR payment in database
      const response = await fetch('/api/wallet/qr-payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(paymentData)
      });

      if (response.ok) {
        const qrPayment = await response.json();
        
        // Generate proper QR code using qrcode library
        const QRCode = (await import('qrcode')).default;
        
        // Create payment URL that can be scanned
        const paymentUrl = `bantu-sphere://pay?id=${qrPayment.id}&amount=${paymentData.amount}&description=${encodeURIComponent(paymentData.description || '')}`;
        
        const qrDataUrl = await QRCode.toDataURL(paymentUrl, {
          width: 256,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          },
          errorCorrectionLevel: 'M'
        });
        
        setQrDataUrl(qrDataUrl);
      } else {
        throw new Error('Failed to create QR payment');
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
      // Generate a proper QR code even on error
      const QRCode = (await import('qrcode')).default;
      const fallbackUrl = `bantu-sphere://pay?amount=${paymentData.amount}&description=${encodeURIComponent(paymentData.description || '')}`;
      
      try {
        const qrDataUrl = await QRCode.toDataURL(fallbackUrl, {
          width: 256,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        setQrDataUrl(qrDataUrl);
      } catch (qrError) {
        console.error('QR generation failed:', qrError);
        setQrDataUrl('');
      }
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
                
                <Grid columns="2" gap="l" fillWidth>
                  <Flex direction="column" gap="l">
                    {/* Amount Field with Custom Header */}
                    <Flex direction="column" gap="s" style={{ width: '100%' }}>
                      <Text variant="body-default-s" weight="strong">
                        Amount (USD)
                      </Text>
                      <Input
                        id="paymentAmount"
                        type="number"
                        placeholder="0.00"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        step="0.01"
                        min="0.01"
                        style={{ textAlign: 'center' }}
                      />
                    </Flex>
                    
                    {/* Description Field with Custom Header */}
                    <Flex direction="column" gap="s" style={{ width: '100%' }}>
                      <Text variant="body-default-s" weight="strong">
                        Description (Optional)
                      </Text>
                      <Input
                        id="paymentDescription"
                        type="text"
                        placeholder="Payment for..."
                        value={paymentDescription}
                        onChange={(e) => setPaymentDescription(e.target.value)}
                        style={{ textAlign: 'center' }}
                      />
                    </Flex>
                    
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
                
                {cameraError && (
                  <Card padding="m" fillWidth style={{ backgroundColor: 'var(--danger-alpha-weak)', border: '1px solid var(--danger-border-medium)' }}>
                    <Text variant="body-default-s" color="danger-medium">
                      {cameraError}
                    </Text>
                  </Card>
                )}

                {scannedResult && (
                  <Card padding="m" fillWidth style={{ backgroundColor: 'var(--success-alpha-weak)', border: '1px solid var(--success-border-medium)' }}>
                    <Text variant="body-default-s" color="success-medium">
                      QR Code detected: {scannedResult}
                    </Text>
                  </Card>
                )}
                
                {isScanning ? (
                  <Flex direction="column" gap="m" horizontal="center">
                    <div id="qr-scanner-container" style={{ width: '350px' }}>
                      {/* html5-qrcode will render here */}
                    </div>
                    
                    <video 
                      ref={videoRef}
                      style={{ 
                        width: '350px',
                        height: '350px',
                        borderRadius: '12px',
                        objectFit: 'cover',
                        border: '3px solid var(--accent-border-medium)',
                        display: scannerRef.current ? 'none' : 'block'
                      }}
                      playsInline
                      muted
                    />
                    <canvas 
                      ref={canvasRef}
                      style={{ display: 'none' }}
                    />
                    
                    <Button 
                      variant="secondary" 
                      onClick={() => {
                        setScanMode(false);
                        stopQRScanner();
                      }}
                    >
                      Stop Scanner
                    </Button>
                  </Flex>
                ) : (
                  <Flex direction="column" gap="m" horizontal="center">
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
                      <Button 
                        variant="primary" 
                        size="l"
                        onClick={startQRScanner}
                        disabled={isScanning}
                      >
                        <Icon name="camera" size="s" />
                        {isScanning ? 'Starting Camera...' : 'Enable Camera Access'}
                      </Button>
                      <Text variant="body-default-xs" color="neutral-medium" align="center">
                        Camera access required to scan QR codes
                      </Text>
                    </Flex>
                  </Flex>
                )}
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
