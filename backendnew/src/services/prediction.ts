import { spawn } from "child_process";
import { join } from "path";

export interface PredictionInput {
  age: number;
  bmi: number;
  cycle_length: number;
  period_length: number;
  last_period_date: string;
  symptoms?: string[];
}

export interface PredictionOutput {
  predicted_days: number;
  next_period_date: string;
  risk_level: string;
  probability_score: number;
}

export async function predictCycle(input: PredictionInput): Promise<PredictionOutput> {
  return new Promise((resolve, reject) => {
    // Try multiple Python paths
    const pythonPaths = [
      "python3",
      "python",
      "C:\\Users\\chita\\AppData\\Local\\Microsoft\\WindowsApps\\python.exe",
      "py"
    ];

    let pythonProcess: any = null;
    let triedPaths = 0;

    const tryNextPath = () => {
      if (triedPaths >= pythonPaths.length) {
        reject(new Error("Python not found. Please install Python 3.8+"));
        return;
      }

      const pythonCmd = pythonPaths[triedPaths];
      triedPaths++;

      const scriptPath = join(process.cwd(), "python_scripts", "predict.py");

      pythonProcess = spawn(pythonCmd, [scriptPath], { stdio: ['pipe', 'pipe', 'pipe'] });

      let output = "";
      let errorOutput = "";

      pythonProcess.stdout.on("data", (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on("data", (data) => {
        errorOutput += data.toString();
      });

      pythonProcess.on("close", (code) => {
        try {
          if (code !== 0) {
            if (triedPaths < pythonPaths.length) {
              // Try next Python path
              tryNextPath();
              return;
            }
            reject(new Error(`Python process exited with code ${code}: ${errorOutput}`));
            return;
          }

          const result = JSON.parse(output);

          if (result.error) {
            reject(new Error(result.error));
            return;
          }

          resolve(result);
        } catch (parseError) {
          reject(new Error(`Failed to parse prediction output: ${output}`));
        }
      });

      pythonProcess.on("error", (error) => {
        if (triedPaths < pythonPaths.length) {
          // Try next Python path
          tryNextPath();
          return;
        }
        reject(new Error(`Failed to execute Python script: ${error.message}`));
      });

      pythonProcess.stdin.write(JSON.stringify(input));
      pythonProcess.stdin.end();
    };

    tryNextPath();
  });
}
