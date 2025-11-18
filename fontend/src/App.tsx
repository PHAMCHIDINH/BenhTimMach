import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

type Intensity = 'nhẹ' | 'vừa';
type TimeBlock = 'sáng' | 'chiều' | 'tối';
type BackendRiskLevel = 'thấp' | 'trung_bình' | 'cao';

interface PatientPayload {
  age: number;
  height: number;
  weight: number;
  ap_hi: number;
  ap_lo: number;
  cholesterol: number;
  gluc: number;
  gender: 'male' | 'female';
  smoke: boolean;
  alco: boolean;
  active: boolean;
}

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  stage: string;
  notes: string;
  availableMinutes: number;
  preferredTime: TimeBlock;
  intensity: Intensity;
  tags: string[];
  metrics: {
    heightCm: number;
    weightKg: number;
    ap_hi: number;
    ap_lo: number;
    cholesterol: number;
    gluc: number;
  };
  payload: PatientPayload;
}

interface PredictionResult {
  probability: number;
  risk_level: BackendRiskLevel;
  recommendation: string;
}

interface ExercisePlan {
  id: string;
  title: string;
  focus: string;
  intensity: Intensity;
  duration: string;
  frequency: string;
  targetMinutes: number;
  bestTime: TimeBlock | 'linh hoạt';
  equipment: string;
  benefits: string[];
  instructions: string[];
  caution: string;
}

const riskLabels: Record<BackendRiskLevel, string> = {
  thấp: 'Thấp',
  'trung_bình': 'Trung bình',
  cao: 'Cao'
};

const exercisePlans: ExercisePlan[] = [
  {
    id: 'walk',
    title: 'Đi bộ kiểm soát nhịp tim',
    focus: 'Hiếu khí nhẹ',
    intensity: 'nhẹ',
    duration: '20-25 phút',
    frequency: '5 lần/tuần',
    targetMinutes: 25,
    bestTime: 'sáng',
    equipment: 'Giày mềm, đồng hồ đo nhịp tim',
    benefits: [
      'Ổn định huyết áp và lưu thông máu',
      'Giảm căng thẳng, ngủ tốt hơn'
    ],
    instructions: [
      'Khởi động xoay khớp 5 phút trước khi ra ngoài',
      'Đi bộ với bước đều, giữ nhịp tim ở mức 50-60% tối đa',
      'Thả lỏng và hít sâu 3 phút cuối'
    ],
    caution: 'Dừng lại ngay khi thấy tức ngực hoặc nhịp tim vượt 120 bpm.'
  },
  {
    id: 'bike',
    title: 'Đạp xe tự kiểm soát lực',
    focus: 'Tăng sức bền mà không quá tải tim',
    intensity: 'vừa',
    duration: '25-35 phút',
    frequency: '3-4 lần/tuần',
    targetMinutes: 30,
    bestTime: 'chiều',
    equipment: 'Xe đạp tại chỗ hoặc ngoài trời',
    benefits: [
      'Cải thiện dung nạp gắng sức',
      'Hỗ trợ kiểm soát cân nặng'
    ],
    instructions: [
      'Đạp nhẹ 5 phút để khởi động khớp gối',
      'Tăng nhẹ lực cản nhưng vẫn trò chuyện được',
      'Giãn cơ đùi, bắp chân khi kết thúc'
    ],
    caution: 'Tránh địa hình dốc; luôn mang nước và theo dõi mạch.'
  },
  {
    id: 'yoga',
    title: 'Yoga phục hồi & hít thở',
    focus: 'Ổn định thần kinh tự chủ',
    intensity: 'nhẹ',
    duration: '15-20 phút',
    frequency: '5-6 lần/tuần',
    targetMinutes: 20,
    bestTime: 'tối',
    equipment: 'Thảm yoga, ghế tựa',
    benefits: [
      'Giảm stress và huyết áp',
      'Cải thiện độ linh hoạt khớp vai-ngực'
    ],
    instructions: [
      'Ngồi thẳng lưng, hít vào 4 giây và thở ra 6 giây',
      'Thực hiện động tác vươn ngực, gập người nhẹ với ghế hỗ trợ',
      'Kết thúc bằng 3 vòng thở bụng sâu'
    ],
    caution: 'Không cúi gập sâu nếu chóng mặt; giữ nhịp thở chậm rãi.'
  },
  {
    id: 'strength',
    title: 'Chuỗi sức mạnh nhẹ nhàng',
    focus: 'Tăng lực cơ hỗ trợ tim',
    intensity: 'vừa',
    duration: '18-22 phút',
    frequency: '2-3 lần/tuần',
    targetMinutes: 20,
    bestTime: 'linh hoạt',
    equipment: 'Dây kháng lực nhẹ hoặc chai nước',
    benefits: [
      'Cải thiện tư thế và chức năng phổi',
      'Giảm tải cho tim nhờ cơ bắp chắc khỏe'
    ],
    instructions: [
      'Thực hiện 8-10 lần nâng tay với nhịp thở đều',
      'Ngồi đứng ghế 10 lần, giữ đầu gối không vượt mũi chân',
      'Kéo dây kháng lực mở ngực 2 hiệp'
    ],
    caution: 'Nghỉ 1 phút giữa các hiệp, không nín thở khi gắng sức.'
  }
];

const warmupChecklist = [
  'Đo huyết áp, ghi lại và chỉ tập khi trong ngưỡng bác sĩ cho phép',
  'Khởi động khớp vai, cổ tay, cổ chân trong 3-5 phút',
  'Uống 1 ly nước nhỏ, tránh để cơ thể mất nước',
  'Mang theo thuốc kê toa cần dùng khi có triệu chứng'
];

const monitoringSteps = [
  'Theo dõi nhịp tim trong và sau buổi tập, ghi nhật ký',
  'Đánh dấu cảm giác mệt, đau ngực, khó thở để thông báo bác sĩ',
  'Chỉ tăng thời gian hoặc cường độ tối đa 10% mỗi tuần'
];

const riskMessages: Record<BackendRiskLevel, string> = {
  thấp: 'Bạn có thể duy trì các bài tập nhẹ đến vừa với sự theo dõi định kỳ.',
  'trung_bình':
    'Ưu tiên bài tập hiếu khí nhẹ, nghỉ xen kẽ và cập nhật chỉ số cho bác sĩ.',
  cao: 'Chỉ tập khi đã được bác sĩ đồng ý và luôn có người thân quan sát.'
};

const intensityDetails: Record<Intensity, string> = {
  nhẹ: 'Nhịp tim 50-60% tối đa, vẫn trò chuyện thoải mái.',
  vừa: 'Nhịp tim 60-70% tối đa, cảm giác ấm người nhưng không hụt hơi.'
};

function App() {
  const [intensity, setIntensity] = useState<Intensity>('nhẹ');
  const [availableMinutes, setAvailableMinutes] = useState(30);
  const [timeOfDay, setTimeOfDay] = useState<TimeBlock>('sáng');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientsError, setPatientsError] = useState<string | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  const selectedPatient = useMemo(
    () => patients.find((patient) => patient.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  );

  useEffect(() => {
    const loadPatients = async () => {
      setPatientsLoading(true);
      setPatientsError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/patients`);
        if (!response.ok) {
          throw new Error('Không tải được danh sách bệnh nhân');
        }
        const data = await response.json();
        const patientList: Patient[] = data.patients ?? [];
        setPatients(patientList);
        if (patientList.length > 0) {
          setSelectedPatientId(patientList[0].id);
        }
      } catch (error) {
        console.error(error);
        setPatientsError('Không tải được danh sách bệnh nhân.');
      } finally {
        setPatientsLoading(false);
      }
    };
    loadPatients();
  }, []);

  useEffect(() => {
    if (!selectedPatient) {
      return;
    }
    setIntensity(selectedPatient.intensity);
    setAvailableMinutes(selectedPatient.availableMinutes);
    setTimeOfDay(selectedPatient.preferredTime);
  }, [selectedPatient?.id]);

  useEffect(() => {
    if (!selectedPatient) {
      return;
    }
    let ignore = false;
    const fetchPrediction = async () => {
      setIsPredicting(true);
      setPredictionError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/predict`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(selectedPatient.payload)
        });
        if (!response.ok) {
          throw new Error('Không dự đoán được rủi ro.');
        }
        const data = (await response.json()) as PredictionResult;
        if (!ignore) {
          setPrediction(data);
        }
      } catch (error) {
        console.error(error);
        if (!ignore) {
          setPredictionError('Không lấy được gợi ý từ mô hình.');
          setPrediction(null);
        }
      } finally {
        if (!ignore) {
          setIsPredicting(false);
        }
      }
    };
    fetchPrediction();
    return () => {
      ignore = true;
    };
  }, [selectedPatient]);

  const filteredPlans = useMemo(() => {
    return exercisePlans.filter((plan) => {
      const matchIntensity = plan.intensity === intensity;
      const matchTime =
        plan.bestTime === 'linh hoạt' || plan.bestTime === timeOfDay;
      const matchDuration = plan.targetMinutes <= availableMinutes + 5;
      return matchIntensity && matchTime && matchDuration;
    });
  }, [intensity, timeOfDay, availableMinutes]);

  const recommendedPlan =
    filteredPlans[0] ??
    exercisePlans.find((plan) => plan.intensity === intensity) ??
    exercisePlans[0];

  const selectedRiskLevel = prediction?.risk_level;
  const riskMessage = selectedRiskLevel
    ? riskMessages[selectedRiskLevel]
    : 'Đang chờ dự đoán từ mô hình.';
  const riskLabel = selectedRiskLevel ? riskLabels[selectedRiskLevel] : '--';
  const probabilityLabel =
    prediction && typeof prediction.probability === 'number'
      ? `${(prediction.probability * 100).toFixed(1)}%`
      : '--';

  const patientMetrics = selectedPatient
    ? [
        { label: 'Chiều cao', value: `${selectedPatient.metrics.heightCm} cm` },
        { label: 'Cân nặng', value: `${selectedPatient.metrics.weightKg} kg` },
        {
          label: 'Huyết áp',
          value: `${selectedPatient.metrics.ap_hi}/${selectedPatient.metrics.ap_lo} mmHg`
        },
        { label: 'Cholesterol', value: `Mức ${selectedPatient.metrics.cholesterol}` },
        { label: 'Glucose', value: `Mức ${selectedPatient.metrics.gluc}` }
      ]
    : [];

  return (
    <div className="app-shell">
      <main className="content">
        <section className="hero">
          <div>
            <p className="eyebrow">Chăm sóc chủ động</p>
            <h1>
              {selectedPatient
                ? `Hồ sơ: ${selectedPatient.name}`
                : 'Chọn bệnh nhân để xem gợi ý bài tập'}
            </h1>
            <p className="subtitle">
              {selectedPatient
                ? selectedPatient.stage
                : 'Ứng dụng kết nối API Flask để lấy dữ liệu bệnh nhân và gợi ý bài tập phù hợp.'}
            </p>
            {selectedPatient && (
              <>
                <p className="patient-note">{selectedPatient.notes}</p>
                <div className="tag-row">
                  {selectedPatient.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="hero-metrics">
            <div>
              <p className="metric-label">Nguy cơ mô hình</p>
              <p className="metric-value">{riskLabel}</p>
              <p className="metric-note">
                {isPredicting ? 'Đang tính toán...' : riskMessage}
              </p>
            </div>
            <div>
              <p className="metric-label">Xác suất mắc bệnh</p>
              <p className="metric-value">{probabilityLabel}</p>
              <p className="metric-note">
                {predictionError ?? 'Kỳ vọng giảm khi duy trì tập luyện đều.'}
              </p>
            </div>
            <div>
              <p className="metric-label">Khuyến nghị bác sĩ</p>
              <p className="metric-value">{availableMinutes} phút</p>
              <p className="metric-note">
                {selectedPatient
                  ? `Ưu tiên tập vào buổi ${selectedPatient.preferredTime}.`
                  : 'Đang chờ chọn bệnh nhân.'}
              </p>
            </div>
          </div>
        </section>

        <section className="patient-section">
          <div className="section-header">
            <div>
              <p className="eyebrow">Danh sách bệnh nhân demo</p>
              <h2>Chọn hồ sơ để đồng bộ với API /predict</h2>
            </div>
            {patientsError && <p className="error-text">{patientsError}</p>}
          </div>
          {patientsLoading ? (
            <div className="loading-state">Đang tải dữ liệu bệnh nhân...</div>
          ) : (
            <div className="patient-grid">
              {patients.map((patient) => (
                <button
                  key={patient.id}
                  className={`patient-card ${
                    selectedPatientId === patient.id ? 'active' : ''
                  }`}
                  onClick={() => setSelectedPatientId(patient.id)}
                >
                  <div className="patient-card-header">
                    <div>
                      <p className="patient-name">{patient.name}</p>
                      <p className="patient-stage">{patient.stage}</p>
                    </div>
                    <span className="status-badge">{patient.gender === 'male' ? 'Nam' : 'Nữ'}</span>
                  </div>
                  <div className="patient-meta">
                    <span>Tuổi {patient.age}</span>
                    <span>{patient.availableMinutes} phút/buổi</span>
                    <span>Ưa thích: {patient.preferredTime}</span>
                  </div>
                  <div className="tag-row compact">
                    {patient.tags.map((tag) => (
                      <span key={`${patient.id}-${tag}`} className="tag-chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard">
          <div className="filters-card">
            <h2>Cá nhân hóa bài tập</h2>
            <p className="card-desc">
              Điều chỉnh các lựa chọn bên dưới để đồng bộ với trạng thái hiện tại của
              bệnh nhân và sở thích luyện tập.
            </p>
            <div className="filter-group">
              <span>Cường độ mong muốn</span>
              <div className="chip-row">
                {(['nhẹ', 'vừa'] as Intensity[]).map((option) => (
                  <button
                    key={option}
                    className={`chip ${option === intensity ? 'active' : ''}`}
                    onClick={() => setIntensity(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <p className="helper-text">{intensityDetails[intensity]}</p>
            </div>

            <div className="filter-group">
              <span>Bạn rảnh bao lâu?</span>
              <div className="chip-row">
                {[15, 20, 30, 40].map((minutes) => (
                  <button
                    key={minutes}
                    className={`chip ${
                      minutes === availableMinutes ? 'active' : ''
                    }`}
                    onClick={() => setAvailableMinutes(minutes)}
                  >
                    {minutes} phút
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <span>Thời điểm bạn thích tập</span>
              <div className="chip-row">
              {(['sáng', 'chiều', 'tối'] as TimeBlock[]).map((time) => (
                <button
                  key={time}
                  className={`chip ${time === timeOfDay ? 'active' : ''}`}
                  onClick={() => setTimeOfDay(time)}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="plan-showcase">
            <div className="plan-header">
              <p className="eyebrow">Khuyến nghị ưu tiên</p>
              <h2>{recommendedPlan.title}</h2>
              <p>{recommendedPlan.focus}</p>
            </div>
            <div className="plan-meta">
              <div>
                <p className="meta-label">Thời lượng</p>
                <p className="meta-value">{recommendedPlan.duration}</p>
              </div>
              <div>
                <p className="meta-label">Tần suất</p>
                <p className="meta-value">{recommendedPlan.frequency}</p>
              </div>
              <div>
                <p className="meta-label">Dụng cụ</p>
                <p className="meta-value">{recommendedPlan.equipment}</p>
              </div>
            </div>

            <ul className="benefit-list">
              {recommendedPlan.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>

            <div className="alert-box">
              <strong>Lưu ý:</strong>{' '}
              {prediction?.recommendation ?? recommendedPlan.caution}
            </div>
          </div>
        </section>

        {selectedPatient && (
          <section className="patient-detail">
            <div className="tip-card">
              <h3>Số liệu nhịp tim & chuyển hóa</h3>
              <ul>
                {patientMetrics.map((metric) => (
                  <li key={metric.label}>
                    <strong>{metric.label}:</strong> {metric.value}
                  </li>
                ))}
              </ul>
            </div>
            <div className="tip-card">
              <h3>Hướng dẫn bác sĩ</h3>
              <p>
                {prediction?.recommendation ??
                  'Chọn bệnh nhân để hiển thị hướng dẫn mới nhất từ mô hình dựa trên API Flask.'}
              </p>
              <p className="helper-text">
                Mọi thay đổi về triệu chứng cần được báo lại để cập nhật dữ liệu đầu vào và
                tái chạy mô hình.
              </p>
            </div>
          </section>
        )}

        <section className="plan-grid">
          {filteredPlans.length === 0 ? (
            <div className="empty-state">
              <p>
                Chưa có bài tập phù hợp với lựa chọn hiện tại. Hãy thử giảm thời
                lượng hoặc chọn cường độ khác nhẹ hơn.
              </p>
            </div>
          ) : (
            filteredPlans.map((plan) => (
              <article key={plan.id} className="plan-card">
                <header>
                  <p className="eyebrow">{plan.focus}</p>
                  <h3>{plan.title}</h3>
                </header>
                <div className="plan-info">
                  <span>{plan.duration}</span>
                  <span>{plan.frequency}</span>
                  <span>
                    Thời điểm:{' '}
                    {plan.bestTime === 'linh hoạt' ? 'Linh hoạt' : plan.bestTime}
                  </span>
                </div>
                <ul className="instruction-list">
                  {plan.instructions.map((instruction) => (
                    <li key={instruction}>{instruction}</li>
                  ))}
                </ul>
                <footer>
                  <p className="caution">{plan.caution}</p>
                </footer>
              </article>
            ))
          )}
        </section>

        <section className="tips-grid">
            <div className="tip-card">
              <h3>Checklist khởi động an toàn</h3>
              <ul>
                {warmupChecklist.map((item) => (
                  <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="tip-card">
            <h3>Theo dõi sau buổi tập</h3>
            <ul>
              {monitoringSteps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="tip-card breathing">
            <h3>Góc hít thở phục hồi</h3>
            <p>
              Ngồi thẳng, đặt tay lên bụng. Hít vào bằng mũi 4 giây, giữ 2 giây
              rồi thở ra chậm 6 giây bằng miệng. Thực hiện 5-7 vòng sau mỗi bài
              tập để nhịp tim quay về trạng thái nghỉ.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
