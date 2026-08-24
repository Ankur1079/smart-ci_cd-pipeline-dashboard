/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GitBranch, Github, CheckCircle2, XCircle, RefreshCw, Terminal, User } from 'lucide-react';
import { GitHubRepo } from '../../types/dashboard';

interface PipelineOverviewProps {
  repo: GitHubRepo;
}

export default function PipelineOverview({ repo }: PipelineOverviewProps) {
  const latestBuild = repo.lastBuild;


return (
<div className="space-y-6">

  {/* HEADER */}
  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">

    <div className="flex justify-between items-center">

      <div>
        <p className="text-xs uppercase tracking-widest text-indigo-500 font-bold">
          Smart Pipeline
        </p>

        <h2 className="text-2xl font-black mt-1">
          {repo.owner}/{repo.name}
        </h2>

        <p className="text-slate-500 text-sm mt-2">
          Branch : <b>{repo.activeBranch}</b>
        </p>

      </div>

      <div>

        {latestBuild.status=="success" &&

        <div className="px-4 py-2 rounded-full bg-green-100 text-green-700 font-bold">
          SUCCESS
        </div>

        }

        {latestBuild.status=="running" &&

        <div className="px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-bold animate-pulse">
          RUNNING
        </div>

        }

        {latestBuild.status=="failed" &&

        <div className="px-4 py-2 rounded-full bg-red-100 text-red-700 font-bold">
          FAILED
        </div>

        }

        {latestBuild.status=="queued" &&

        <div className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-bold">
          QUEUED
        </div>

        }

      </div>

    </div>

  </div>



{/* Build Information */}

<div className="grid md:grid-cols-4 gap-4">

<div className="bg-white rounded-2xl border p-5">

<p className="text-xs text-slate-500 uppercase">
Commit
</p>

<p className="font-bold mt-2">
{latestBuild.commitHash}
</p>

</div>

<div className="bg-white rounded-2xl border p-5">

<p className="text-xs text-slate-500 uppercase">
Triggered By
</p>

<p className="font-bold mt-2">
{latestBuild.triggeredBy}
</p>

</div>

<div className="bg-white rounded-2xl border p-5">

<p className="text-xs text-slate-500 uppercase">
Duration
</p>

<p className="font-bold mt-2">

{latestBuild.durationMs
? `${latestBuild.durationMs/1000}s`
: "--"}

</p>

</div>

<div className="bg-white rounded-2xl border p-5">

<p className="text-xs text-slate-500 uppercase">
Engine
</p>

<p className="font-bold mt-2">
{repo.pipelineType}
</p>

</div>

</div>



{/* Pipeline */}

<div className="bg-white border rounded-3xl p-6">

<h3 className="font-bold text-lg mb-8">

Pipeline Stages

</h3>

<div className="flex items-center justify-between overflow-x-auto">

{latestBuild.steps.map((step,index)=>{

const success=step.status==="success";
const running=step.status==="running";
const failed=step.status==="failed";

return(

<React.Fragment key={step.name}>

<div className="flex flex-col items-center min-w-[130px]">

<div className={`
w-16 h-16 rounded-full flex items-center justify-center border-4
${success && "bg-green-100 border-green-500"}
${running && "bg-blue-100 border-blue-500 animate-pulse"}
${failed && "bg-red-100 border-red-500"}
${step.status=="pending" && "bg-slate-100 border-slate-300"}
`}>

{success && <CheckCircle2 className="text-green-600"/>}

{running && <RefreshCw className="animate-spin text-blue-600"/>}

{failed && <XCircle className="text-red-600"/>}

{step.status=="pending" && <GitBranch/>}

</div>

<p className="mt-3 text-sm font-bold">
{step.name}
</p>

<p className="text-xs text-slate-500">

{step.status.toUpperCase()}

</p>

</div>

{index!=latestBuild.steps.length-1 &&

<div className="flex-1 h-1 bg-slate-200 mx-2">

<div
className={`h-1 rounded
${success?"bg-green-500":"bg-slate-300"}`}
style={{width:success?"100%":"40%"}}
/>

</div>

}

</React.Fragment>

)

})}

</div>

</div>



{/* Console */}

<div className="bg-[#0f172a] rounded-3xl border border-slate-700">

<div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">

<div className="flex items-center gap-2">

<Terminal className="text-green-400"/>

<span className="text-white font-bold">
Pipeline Logs
</span>

</div>

</div>

<div className="h-[350px] overflow-auto p-6 font-mono text-sm">

{latestBuild.logs.map((log,index)=>(

<div
key={index}
className={`
mb-2
${log.includes("ERROR")?"text-red-400":""}
${log.includes("SUCCESS")?"text-green-400":""}
${log.includes("WARNING")?"text-yellow-400":"text-slate-300"}
`}
>

{log}

</div>

))}

</div>

</div>

</div>
)}