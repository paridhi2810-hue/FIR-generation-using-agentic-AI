import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Phone,
  MapPin,
  Calendar,
  Clock,
  AlertTriangle,
  FileText,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Shield
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface ExtractedField {
  id: string
  label: string
  value: string
  icon: React.ElementType
  confidence: number
  isEditing: boolean
}



export default function InformationExtractionPage() {
  const navigate = useNavigate()
  const [isExtracting, setIsExtracting] = useState(true)
  const [fields, setFields] = useState<ExtractedField[]>([])
  const [extractionProgress, setExtractionProgress] = useState(0)

  const getValue = (...values: unknown[]) => {
    const value = values.find(item =>
      item !== undefined &&
      item !== null &&
      String(item).trim() !== ""
    )

    return value === undefined || value === null
      ? ""
      : String(value)
  }

  const getListValue = (...values: unknown[]) => {
    const value = values.find(item => {
      if (Array.isArray(item)) return item.length > 0

      return item !== undefined &&
        item !== null &&
        String(item).trim() !== ""
    })

    if (Array.isArray(value)) {
      return value
        .map(item =>
          typeof item === "string"
            ? item
            : item?.title || item?.section || ""
        )
        .filter(Boolean)
        .join(", ")
    }

    return value === undefined || value === null
      ? ""
      : String(value)
  }

useEffect(() => {

  const dashboardData = JSON.parse(
    localStorage.getItem("firDashboard") || "{}"
  )

  console.log("FULL API RESPONSE", dashboardData)
  console.log("DASHBOARD", dashboardData.dashboard)

  console.log(
    "DASHBOARD DATA:",
    dashboardData
  )
console.log(
  "CASE OVERVIEW:",
  dashboardData?.dashboard?.case_overview
)

console.log(
  "INCIDENT:",
  dashboardData?.dashboard?.case_overview?.incident
)

console.log(
  "COMPLAINANT:",
  dashboardData?.dashboard?.case_overview?.complainant
)

console.log(
  "ACCUSED:",
  dashboardData?.dashboard?.case_overview?.accused
)
  const dashboard =
    dashboardData?.dashboard || {}
  const caseData =
    dashboard?.case_overview ||
    {}
  const legalAnalysis =
    dashboard?.legal_analysis || {}
  const incident =
    caseData?.incident || {}

  const complainant =
    caseData?.complainant || {}

  const accused =
    caseData?.accused || {}
const incidentSummary =
  getValue(
    caseData?.incident_summary,
    caseData?.summary,
    incident.Summary,
    incident.summary
  )

const incidentDate =
  getValue(
    caseData?.incident_date,
    caseData?.date,
    incident.Date,
    incident.date
  )

const incidentTime =
  getValue(
    caseData?.incident_time,
    caseData?.time,
    incident.Time,
    incident.time
  )

const incidentLocation =
  getValue(
    caseData?.location,
    caseData?.incident_location,
    incident.Location,
    incident.location
  )

const complainantName =
  getValue(
    caseData?.victim_name,
    caseData?.complainant_name,
    complainant.Name,
    complainant.name
  )

const complainantPhone =
  getValue(
    caseData?.victim_phone,
    caseData?.complainant_phone,
    complainant.Phone,
    complainant.phone
  )

const accusedName =
  getValue(
    caseData?.accused_name,
    accused.Name,
    accused.name
  )

const crimeType =
  getListValue(
    caseData?.possible_offences,
    caseData?.crime_type,
    incident.offence,
    legalAnalysis?.recommended_sections
  )
  const extractedFields: ExtractedField[] = [
    {
  id: "summary",
  label: "Incident Summary",
  value: incidentSummary,
  icon: FileText,
  confidence: 100,
  isEditing: false
},

    {
      id: "name",
      label: "Complainant Name",
      value: complainantName,
      icon: User,
      confidence: 100,
      isEditing: false
    },

    {
      id: "mobile",
      label: "Mobile Number",
      value: complainantPhone,
      icon: Phone,
      confidence: 100,
      isEditing: false
    },

    {
      id: "location",
      label: "Location",
      value: incidentLocation,
      icon: MapPin,
      confidence: 100,
      isEditing: false
    },

    {
      id: "date",
      label: "Incident Date",
      value: incidentDate,
      icon: Calendar,
      confidence: 100,
      isEditing: false
    },

    {
      id: "time",
      label: "Incident Time",
      value: incidentTime,
      icon: Clock,
      confidence: 100,
      isEditing: false
    },

    {
      id: "suspect",
      label: "Accused Name",
      value: accusedName,
      icon: AlertTriangle,
      confidence: 100,
      isEditing: false
    },

    {
      id: "crimeType",
      label: "Crime Type",
      value:
        crimeType ||
        caseData?.possible_offences?.[0] ||
        "",
      icon: Shield,
      confidence: 100,
      isEditing: false
    }

  ]

  setFields(
    extractedFields
  )

  setExtractionProgress(
    100
  )

  setIsExtracting(
    false
  )

}, [])

  const toggleEdit = (id: string) => {
    setFields(prev => prev.map(f =>
      f.id === id ? { ...f, isEditing: !f.isEditing } : f
    ))
  }

  const updateFieldValue = (id: string, value: string) => {
    setFields(prev => prev.map(f =>
      f.id === id ? { ...f, value } : f
    ))
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-success'
    if (confidence >= 70) return 'text-warning'
    return 'text-danger'
  }

  const handleContinue = () => {
    const fieldValue = (id: string) =>
      fields.find(field => field.id === id)?.value || ""

    const dashboardData = JSON.parse(
      localStorage.getItem("firDashboard") || "{}"
    )

    const overview =
      dashboardData?.dashboard?.case_overview || {}

    const complainant =
      overview?.complainant || {}

    const incident =
      overview?.incident || {}

    const property =
      overview?.property || {}

    const cyber =
      overview?.cyber || {}

    const legalAnalysis =
      dashboardData?.dashboard?.legal_analysis || {}

    const possibleOffences =
      Array.isArray(overview?.possible_offences) && overview.possible_offences.length
        ? overview.possible_offences
        : legalAnalysis?.recommended_sections
          ?.map((section: any) => section.title)
          ?.filter(Boolean) || []

    const caseData = {
      incident_summary: fieldValue("summary"),
      victim_name: fieldValue("name"),
      victim_phone: fieldValue("mobile"),
      victim_father_name: getValue(
        overview?.victim_father_name,
        complainant.Father_Name,
        complainant.father_name
      ),
      victim_age: getValue(
        overview?.victim_age,
        complainant.Age,
        complainant.age
      ),
      victim_gender: getValue(
        overview?.victim_gender,
        complainant.Gender,
        complainant.gender
      ),
      victim_address: getValue(
        overview?.victim_address,
        complainant.Address,
        complainant.address
      ),
      location: fieldValue("location"),
      incident_date: fieldValue("date"),
      incident_time: fieldValue("time"),
      accused_name: fieldValue("suspect"),
      crime_type: fieldValue("crimeType"),
      property_type: getValue(
        overview?.property_type,
        property.Type,
        property.type
      ),
      property_value: getValue(
        overview?.property_value,
        property.Value,
        property.value
      ),
      vehicle_number: getValue(
        overview?.vehicle_number,
        property.Registration_Number,
        property.vehicle_number
      ),
      vehicle_model: getValue(
        overview?.vehicle_model,
        property.Vehicle_Model,
        property.vehicle_model
      ),
      vehicle_color: getValue(
        overview?.vehicle_color,
        property.Vehicle_Color,
        property.vehicle_color
      ),
      bank_name: getValue(
        overview?.bank_name,
        cyber.Bank_Name,
        cyber.bank_name
      ),
      transaction_id: getValue(
        overview?.transaction_id,
        cyber.Transaction_ID,
        cyber.transaction_id
      ),
      amount_lost: getValue(
        overview?.amount_lost,
        cyber.Amount_Lost,
        cyber.amount_lost
      ),
      possible_offences: possibleOffences.length
        ? possibleOffences
        : fieldValue("crimeType")
          ? [fieldValue("crimeType")]
          : [],
      offence: getValue(
        overview?.offence,
        incident.offence
      ),
      legal_analysis: legalAnalysis
    }

    localStorage.setItem(
      "caseData",
      JSON.stringify(caseData)
    )

    navigate('/complaint/new/missing')
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Information Extraction</h1>
          <p className="text-muted-foreground mt-1">
            Review and edit extracted information from the complaint
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Extraction Progress</p>
          <p className="text-2xl font-bold text-gradient">{extractionProgress}%</p>
        </div>
      </div>

      {/* Extraction Animation */}
      {isExtracting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-dark rounded-xl p-6 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-accent animate-pulse" />
            <span className="text-lg font-medium">AI is extracting information...</span>
          </div>
          <div className="max-w-md mx-auto">
            <Progress value={extractionProgress} className="h-3" />
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            Analyzing complaint text and identifying key details
          </p>
        </motion.div>
      )}

      {/* Steps Indicator */}
      <div className="flex items-center gap-4">
        {['Complaint Intake', 'Information Extraction', 'Review & Confirm', 'FIR Generation'].map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
              i === 1 ? 'bg-accent text-white' : i < 1 ? 'bg-success text-white' : 'bg-secondary text-muted-foreground'
            )}>
              {i < 1 ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            <span className={cn(
              'text-sm hidden sm:block',
              i === 1 ? 'text-foreground' : 'text-muted-foreground'
            )}>
              {step}
            </span>
            {i < 3 && (
              <ArrowRight className="w-4 h-4 text-muted-foreground hidden sm:block" />
            )}
          </div>
        ))}
      </div>

      {/* Extracted Fields Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map((field, index) => (
          <motion.div
            key={field.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: field.value ? 1 : 0.3, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={cn(
              "bg-card/50 backdrop-blur border-white/10 h-full transition-all duration-300",
              field.isEditing && "border-accent shadow-lg shadow-accent/10"
            )}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                      <field.icon className="w-4 h-4 text-accent" />
                    </div>
                    <span className="text-sm font-medium">{field.label}</span>
                  </div>
                  {field.value && (
                    <Badge
                      variant="secondary"
                      className={cn("text-xs", getConfidenceColor(field.confidence))}
                    >
                      {field.confidence}%
                    </Badge>
                  )}
                </div>

                {field.value ? (
                  <>
                    {field.isEditing ? (
                      <Input
                        value={field.value}
                        onChange={(e) => updateFieldValue(field.id, e.target.value)}
                        className="mt-2"
                        autoFocus
                      />
                    ) : (
                      <p className="text-sm text-foreground/90 mt-2">{field.value}</p>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 text-xs h-7"
                      onClick={() => toggleEdit(field.id)}
                    >
                      {field.isEditing ? 'Save' : 'Edit'}
                    </Button>
                  </>
                ) : (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-4 w-32 bg-secondary/50 rounded animate-pulse" />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-4">
        <Link to="/complaint/new">
          <Button variant="outline">
            Back
          </Button>
        </Link>
        <Button
          size="lg"
          onClick={handleContinue}
          disabled={isExtracting}
          className="min-w-[200px]"
        >
          Continue
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </div>
  )
}
