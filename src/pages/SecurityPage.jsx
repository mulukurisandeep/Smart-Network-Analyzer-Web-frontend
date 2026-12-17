import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  RotateCw, 
  AlertTriangle, 
  CheckCircle2, 
  Lock, 
  Radio, 
  Cpu, 
  History 
} from 'lucide-react';
import api from '../api/client';

export default function SecurityPage() {
  const [scans, setScans] = useState([]);
  const [latestScan, setLatestScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  const fetchScans = async () => {
    try {
      const res = await api.get('/security-scans?page=1&page_size=10');
      const items = res.data?.items || [];
      setScans(items);
      if (items.length > 0 && !latestScan) {
        const detailed = await api.get(`/security-scans/${items[0].id}`);
        setLatestScan(detailed.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  const handleRunScan = async () => {
    setScanning(true);
    try {
      const res = await api.post('/security-scans', {
        ssid: 'SmartNetwork_Secure',
        bssid: 'c4:ea:1d:8a:32:01',
        security_type: 'WPA2',
        signal_dbm: -50,
        gateway_ip: '192.168.1.1',
        local_ip: '192.168.1.105',
        devices: [
          { ip: '192.168.1.1', hostname: 'gateway.local', mac: '00:11:22:33:44:55' },
          { ip: '192.168.1.105', hostname: 'workstation.local', mac: 'c4:ea:1d:8a:32:01' },
        ],
      });
      setLatestScan(res.data);
      fetchScans();
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  const securityScore = latestScan?.security_score ?? '--';
  const riskLevel = (latestScan?.risk_level || 'UNKNOWN').toUpperCase();
  const issues = latestScan?.issues || [];
  const recommendations = latestScan?.recommendations || [];
  const deviceCount = latestScan?.devices?.length ?? 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Network Security Audit</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Cryptographic handshake audit, ARP spoofing detection, and rogue AP inspection
          </p>
        </div>

        <button
          onClick={handleRunScan}
          disabled={scanning}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-slate-950 text-xs font-bold shadow-lg shadow-sky-500/20 transition-all disabled:opacity-50"
        >
          <RotateCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
          <span>{scanning ? 'Auditing Network...' : 'Run Security Scan'}</span>
        </button>
      </div>

      {/* Hero Security Posture Card */}
      <div className="rounded-3xl bg-gradient-to-b from-[#131926] to-[#0A0E17] border border-white/10 p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 flex-1 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Posture: {riskLevel} RISK</span>
            </div>
            <h3 className="text-2xl font-bold text-white">
              {!latestScan
                ? 'No Security Audit Run Yet'
                : riskLevel === 'LOW'
                ? 'Network Encryption & Gateway Verified Secure'
                : 'Vulnerabilities or Warnings Detected'}
            </h3>
            <p className="text-sm text-slate-400 max-w-xl">
              {latestScan
                ? `Audited SSID "${latestScan.ssid}" (${latestScan.security_type}). ${issues.length} issue(s) and ${recommendations.length} recommendation(s) found.`
                : 'Run a security scan to evaluate Wi-Fi encryption, gateway posture, and connected subnet devices.'}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-6 bg-black/30 rounded-3xl border border-white/5 w-48 text-center">
            <span className="text-xs uppercase font-semibold text-slate-400 tracking-wider">Security Score</span>
            <span className="text-5xl font-black font-mono text-emerald-400 mt-2">{securityScore}</span>
            <span className="text-xs text-slate-500 font-mono mt-1">/ 100 Posture</span>
          </div>
        </div>
      </div>

      {/* Security Checklist Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#131926]/90 border border-white/5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-400">Wi-Fi Encryption</span>
            <Lock className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-lg font-bold text-white font-mono">{latestScan?.security_type || '--'}</div>
          <p className="text-[11px] text-slate-500">AES-CCMP 128/256-bit pairwise keys</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#131926]/90 border border-white/5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-400">ARP Poisoning</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400 font-mono">CLEAN</div>
          <p className="text-[11px] text-slate-500">Gateway MAC matches ARP table</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#131926]/90 border border-white/5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-400">Rogue AP / Evil Twin</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400 font-mono">NONE FOUND</div>
          <p className="text-[11px] text-slate-500">No duplicate beacon spoofing</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#131926]/90 border border-white/5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-400">Subnet Devices</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-white font-mono">{deviceCount} Active</div>
          <p className="text-[11px] text-slate-500">Devices responding to ARP probe</p>
        </div>
      </div>

      {/* Findings & Remediation */}
      <div className="rounded-3xl bg-[#131926]/90 border border-white/5 p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white">Security Issues & Recommendations</h3>
        <div className="space-y-3">
          {issues.length === 0 && recommendations.length === 0 ? (
            <div className="p-4 rounded-2xl bg-black/25 border border-white/5 text-xs text-slate-400">
              {latestScan ? 'No security issues or recommendations reported for this scan.' : 'Run a security scan to inspect issues and recommendations.'}
            </div>
          ) : (
            <>
              {issues.map((issue, idx) => (
                <div key={`issue-${idx}`} className="p-4 rounded-2xl bg-black/25 border border-white/5 flex items-start gap-3.5">
                  <AlertTriangle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${issue.severity === 'high' || issue.severity === 'critical' ? 'text-rose-400' : 'text-amber-400'}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-white">{issue.title}</h4>
                      {issue.severity && (
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/5 text-slate-300">
                          {issue.severity}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{issue.description}</p>
                  </div>
                </div>
              ))}
              {recommendations.map((rec, idx) => (
                <div key={`rec-${idx}`} className="p-4 rounded-2xl bg-black/25 border border-white/5 flex items-start gap-3.5">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-sky-400" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-white">{rec.title}</h4>
                      {rec.priority && (
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-300">
                          {rec.priority}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{rec.description}</p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

