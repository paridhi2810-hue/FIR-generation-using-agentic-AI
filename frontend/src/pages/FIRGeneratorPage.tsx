import { useState, useEffect } from 'react'

import { Link } from 'react-router-dom'
import {
  ArrowRight,
  FileText,
  Download,
  Save,
  Send,
  CheckCircle2,
  Edit2,
  Eye,
  Shield,
  User,
  MapPin,
  Scale
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/hooks'
import { cn } from '@/lib/utils'


export default function FIRGeneratorPage() {
  const { toast } = useToast()
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPreview, setShowPreview] = useState(true)
  const [firData, setFirData] = useState<any>(null)

    useEffect(() => {

      loadFIR()

    }, [])

    const loadFIR = async () => {
      try {
        const caseData = JSON.parse(
          localStorage.getItem("caseData") || "{}"
        ) ?? {}

        let result = null
        try {
          const response = await fetch(
            "http://127.0.0.1:8000/api/generate-final-fir",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                case_data: caseData
              })
            }
          )

          if (response.ok) {
            result = await response.json()
          } else {
            console.error("Generate FIR API returned error:", response.status)
            toast("Failed to generate FIR: API error " + response.status, "error")
          }
        } catch (err) {
          console.error("Error fetching FIR:", err)
          toast("Failed to load FIR data", "error")
        }

        if (!result || typeof result !== 'object') {
          console.error("Invalid FIR result:", result)
          setFirData({
            number: "AUTO-GEN",
            date: new Date().toISOString().split('T')[0],
            time: new Date().toTimeString().split(' ')[0],
            narrative: "",
            stationName: "FIR Copilot Police Station",
            stationCode: "AUTO",
            district: "Tamil Nadu",
            complainant: {
              name: "",
              fatherName: "",
              age: "",
              gender: "",
              mobile: "",
              address: ""
            },
            incident: {
              date: "",
              time: "",
              place: "",
              nature: ""
            },
            property: {
              type: "",
              description: "",
              registration: "",
              vehicleModel: "",
              vehicleColor: "",
              value: ""
            },
            cyber: {
              bankName: "",
              transactionId: "",
              amountLost: ""
            },
            details: "",
            sections: [],
            officer: {
              name: "AI FIR Copilot",
              rank: "Sub Inspector",
              badge: "AUTO"
            }
          })
          return
        }

        console.log("FIR DATA:", result)

        // Safe property access with fallback values
        const firResult = result?.fir ?? {}
        const legalAnalysis = result?.legal_analysis ?? {}
        
        setFirData({
          number: firResult?.FIR_Number ?? "AUTO-GEN",
          date: firResult?.Incident?.Date ?? "",
          time: firResult?.Incident?.Time ?? "",
          narrative: result?.narrative ?? "",
          stationName: "FIR Copilot Police Station",
          stationCode: "AUTO",
          district: "Tamil Nadu",
          complainant: {
            name: firResult?.Complainant?.Name ?? "",
            fatherName: firResult?.Complainant?.Father_Name ?? "",
            age: firResult?.Complainant?.Age ?? "",
            gender: firResult?.Complainant?.Gender ?? "",
            mobile: firResult?.Complainant?.Phone ?? "",
            address: firResult?.Complainant?.Address ?? ""
          },
          incident: {
            date: firResult?.Incident?.Date ?? "",
            time: firResult?.Incident?.Time ?? "",
            place: firResult?.Incident?.Location ?? "",
            nature: (Array.isArray(firResult?.Possible_Offences) ? firResult.Possible_Offences : []).join(", ")
          },
          property: {
            type: firResult?.Property?.Type ?? "",
            description: [
              firResult?.Property?.Vehicle_Model,
              firResult?.Property?.Vehicle_Color
            ].filter(Boolean).join(", "),
            registration: firResult?.Property?.Registration_Number ?? "",
            vehicleModel: firResult?.Property?.Vehicle_Model ?? "",
            vehicleColor: firResult?.Property?.Vehicle_Color ?? "",
            value: firResult?.Property?.Value ?? ""
          },
          cyber: {
            bankName: firResult?.Cyber?.Bank_Name ?? "",
            transactionId: firResult?.Cyber?.Transaction_ID ?? "",
            amountLost: firResult?.Cyber?.Amount_Lost ?? ""
          },
          details: firResult?.Incident?.Summary ?? "",
          sections: Array.isArray(legalAnalysis?.recommended_sections)
            ? legalAnalysis.recommended_sections.map(
                (item: any) =>
                  `BNS ${item?.section ?? ''} - ${item?.title ?? item?.description ?? "Applicable Section"}`
              ).filter(Boolean)
            : [],
          officer: {
            name: "AI FIR Copilot",
            rank: "Sub Inspector",
            badge: "AUTO"
          }
        })

      } catch (error) {
        console.error("Error loading FIR:", error)
        toast("Failed to load FIR", "error")
        setFirData(null)
      }
    }
 

  const handleSaveDraft = () => {
    toast('FIR draft saved successfully', 'success')
  }

  const handleExportPDF = () => {
    toast('PDF export started', 'info')
  }

  const handleSubmit = () => {
    setShowSubmitDialog(true)
  }

  const confirmSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setShowSubmitDialog(false)
      toast('FIR submitted successfully', 'success')
    }, 2000)
  }
if (!firData) {
  return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-muted-foreground">Loading FIR data...</p>
      </div>
    </div>
  )
}

  const hasValue = (value: unknown) =>
    value !== undefined &&
    value !== null &&
    String(value).trim() !== ""

  const renderField = (
    label: string,
    value: unknown,
    className = ""
  ) => {
    if (!hasValue(value)) return null

    return (
      <div key={label} className={className}>
        <span className="text-muted-foreground">{label}:</span>
        <p className="font-medium">{String(value)}</p>
      </div>
    )
  }

  const complainantEntries = [
    { label: "Name", value: firData?.complainant?.name },
    { label: "Father's Name", value: firData?.complainant?.fatherName },
    { label: "Age", value: firData?.complainant?.age },
    { label: "Gender", value: firData?.complainant?.gender },
    { label: "Mobile", value: firData?.complainant?.mobile },
    { label: "Address", value: firData?.complainant?.address, className: "md:col-span-2" }
  ]

  const incidentEntries = [
    { label: "Date", value: firData?.incident?.date },
    { label: "Time", value: firData?.incident?.time },
    { label: "Place", value: firData?.incident?.place }
  ]

  const propertyEntries = [
    { label: "Property Type", value: firData?.property?.type },
    { label: "Registration", value: firData?.property?.registration },
    { label: "Vehicle Model", value: firData?.property?.vehicleModel },
    { label: "Vehicle Color", value: firData?.property?.vehicleColor },
    { label: "Description", value: firData?.property?.description },
    { label: "Estimated Value", value: firData?.property?.value }
  ]

  const cyberEntries = [
    { label: "Bank Name", value: firData?.cyber?.bankName },
    { label: "Transaction ID", value: firData?.cyber?.transactionId },
    { label: "Amount Lost", value: firData?.cyber?.amountLost }
  ]

  const hasPropertyDetails =
    propertyEntries.some(item => hasValue(item.value))

  const hasCyberDetails =
    cyberEntries.some(item => hasValue(item.value))

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">FIR Draft Generator</h1>
          <p className="text-muted-foreground mt-1">
            Review and finalize the FIR document
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowPreview(!showPreview)}>
            {showPreview ? <Eye className="w-4 h-4 mr-2" /> : <Edit2 className="w-4 h-4 mr-2" />}
            {showPreview ? 'Edit Mode' : 'Preview Mode'}
          </Button>
        </div>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center gap-4">
        {['Complaint Intake', 'Information Extraction', 'Review & Confirm', 'FIR Generation'].map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
              i === 3 ? 'bg-accent text-white' : 'bg-success text-white'
            )}>
              {i < 3 ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            <span className={cn(
              'text-sm hidden sm:block',
              i === 3 ? 'text-accent font-medium' : 'text-muted-foreground'
            )}>
              {step}
            </span>
            {i < 3 && (
              <ArrowRight className="w-4 h-4 text-muted-foreground hidden sm:block" />
            )}
          </div>
        ))}
      </div>

      {/* FIR Document */}
      <Card className="bg-white dark:bg-card/90 backdrop-blur border-white/10 shadow-2xl">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent to-success flex items-center justify-center">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">FIRST INFORMATION REPORT</h2>
                <p className="text-sm text-muted-foreground">{firData?.stationName ?? "FIR Copilot Police Station"}</p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="default" className="text-lg px-4 py-2">
                {firData?.number ?? "AUTO-GEN"}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* FIR Header Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Date:</span>
              <p className="font-medium">{firData?.date ?? 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Time:</span>
              <p className="font-medium">{firData?.time ?? 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Station:</span>
              <p className="font-medium">{firData?.stationCode ?? "AUTO"}</p>
            </div>
            <div>
              <span className="text-muted-foreground">District:</span>
              <p className="font-medium">{firData?.district ?? "Tamil Nadu"}</p>
            </div>
          </div>

          {/* Complainant Details */}
          <div className="bg-secondary/30 rounded-lg p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-accent" />
              Complainant Details
            </h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              {complainantEntries.map(item =>
                renderField(item.label, item.value, item.className)
              )}
            </div>
          </div>

          {/* Incident Details */}
          <div className="bg-secondary/30 rounded-lg p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-warning" />
              Incident Details
            </h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              {incidentEntries.map(item =>
                renderField(item.label, item.value)
              )}
            </div>
          </div>

          {/* Property Details */}
          {hasPropertyDetails && (
            <div className="bg-secondary/30 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-success" />
                Property Details
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                {propertyEntries.map(item =>
                  renderField(item.label, item.value)
                )}
              </div>
            </div>
          )}

          {hasCyberDetails && (
            <div className="bg-secondary/30 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-success" />
                Cyber Transaction Details
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                {cyberEntries.map(item =>
                  renderField(item.label, item.value)
                )}
              </div>
            </div>
          )}

          {/* FIR Narrative */}
          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              FIR Narrative
            </h3>
            <div className="bg-white dark:bg-card rounded p-4 text-sm leading-relaxed whitespace-pre-wrap">
              {firData?.narrative ?? "No narrative generated"}
            </div>
          </div>

          {/* FIR Details */}
          <div className="bg-secondary/30 rounded-lg p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-accent" />
              Occurrence Details
            </h3>
            <Textarea
              value={firData?.details ?? ""}
              className="min-h-[150px] text-sm"
              placeholder="Enter FIR details..."
            />
          </div>

          {/* BNS Sections */}
          <div className="bg-secondary/30 rounded-lg p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Scale className="w-4 h-4 text-accent" />
              Applicable BNS Sections
            </h3>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(firData?.sections) && firData.sections.length > 0 ? (
                firData.sections.map((section: string, idx: number) => (
                  <Badge key={idx} variant="default" className="text-sm px-3 py-1">
                    {section ?? "Unknown Section"}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No sections available</p>
              )}
            </div>
          </div>

          {/* Officer Details */}
          <div className="bg-secondary/30 rounded-lg p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-accent" />
              Investigating Officer
            </h3>
            <div className="flex items-center justify-between">
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>
                  <p className="font-medium">{firData?.officer?.name ?? "AI FIR Copilot"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Rank:</span>
                  <p className="font-medium">{firData?.officer?.rank ?? "Sub Inspector"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Badge No:</span>
                  <p className="font-medium">{firData?.officer?.badge ?? "AUTO"}</p>
                </div>
              </div>
              <div className="text-right hidden md:block">
                <div className="border-t-4 border-foreground w-40 pt-2">
                  <p className="text-xs text-muted-foreground">Signature</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-4">
        <Link to="/complaint/new/bns">
          <Button variant="outline">
            Back
          </Button>
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSaveDraft}>
            <Save className="w-4 h-4 mr-2" />
            Save Draft
          </Button>
          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-2" />
            Submit FIR
          </Button>
        </div>
      </div>

      {/* Submit Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm FIR Submission</DialogTitle>
            <DialogDescription>
              You are about to submit this FIR. This action will forward the FIR to the court and cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-secondary/50 rounded-lg p-4">
              <p className="text-sm"><strong>FIR Number:</strong> {firData.number}</p>
              <p className="text-sm"><strong>Complainant:</strong> {firData.complainant.name}</p>
              <p className="text-sm"><strong>BNS Sections:</strong> {firData.sections.join(', ')}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
              Cancel
            </Button>
            <Button onClick={confirmSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Confirm Submission'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
