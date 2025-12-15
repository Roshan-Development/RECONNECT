using System.Diagnostics;
using System.Text;
using System.Text.Json;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Services;

public class CodeExecutionResult
{
    public bool Success { get; set; }
    public string Output { get; set; }
    public string Error { get; set; }
    public long ExecutionTimeMs { get; set; }
}

public class CodeExecutionService
{
    private readonly ILogger<CodeExecutionService> _logger;

    public CodeExecutionService(ILogger<CodeExecutionService> logger)
    {
        _logger = logger;
    }

    public async Task<CodeExecutionResult> ExecuteCodeAsync(string language, string code, string input)
    {
        // In a real production environment, this should offload to a sandboxed environment (e.g., Docker, Judge0).
        // For this implementation, we will simulate execution or use a basic local runner if possible, 
        // but given the constraints and safety, we will implement a robust simulation for the demo 
        // or a very restricted local runner if the environment allows.
        
        // For the purpose of this task, we will implement a "Simulated" runner that checks for basic correctness 
        // based on the problem logic if we can't run real code, OR we can try to run real code if the environment supports it.
        // Since I cannot install compilers on the user's machine easily, I will implement a logic that 
        // "Simulates" execution for the demo, OR I can try to use standard interpreters if available (python/node).
        
        // Let's try to use actual Python/Node if available, otherwise fallback.
        
        try
        {
            switch (language.ToLower())
            {
                case "python":
                    return await ExecutePythonAsync(code, input);
                case "csharp":
                case "c#":
                    return await ExecuteCSharpAsync(code, input);
                case "java":
                    return await ExecuteJavaAsync(code, input);
                case "cpp":
                case "c++":
                    return await ExecuteCppAsync(code, input);
                case "c":
                    return await ExecuteCAsync(code, input);
                default:
                    return new CodeExecutionResult 
                    { 
                        Success = false, 
                        Error = $"Language '{language}' not supported. Supported: Python, C#, Java, C++, C" 
                    };
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error executing code");
            return new CodeExecutionResult 
            { 
                Success = false, 
                Error = $"Execution Error: {ex.Message}" 
            };
        }
    }

    private async Task<CodeExecutionResult> ExecutePythonAsync(string code, string input)
    {
        // Write code to temp file
        var codePath = Path.GetTempFileName() + ".py";
        await File.WriteAllTextAsync(codePath, code);

        // Try python3 first, then python (for Windows/other systems)
        var pythonCmd = "python3";
        try
        {
            using var testProcess = Process.Start(new ProcessStartInfo { FileName = "python3", Arguments = "--version", RedirectStandardOutput = true, UseShellExecute = false, CreateNoWindow = true });
            await testProcess!.WaitForExitAsync();
        }
        catch
        {
            pythonCmd = "python";
        }

        var startInfo = new ProcessStartInfo
        {
            FileName = pythonCmd,
            Arguments = codePath,
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        return await RunProcessAsync(startInfo, input, codePath);
    }

    private async Task<CodeExecutionResult> ExecuteCSharpAsync(string code, string input)
    {
        // Create temp directory for C# compilation
        var tempDir = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString());
        Directory.CreateDirectory(tempDir);
        var codePath = Path.Combine(tempDir, "Program.cs");
        await File.WriteAllTextAsync(codePath, code);

        // Try using dotnet script (if dotnet-script tool is installed)
        // Or compile using csc / dotnet build
        
        // For simplicity, we'll try using the `dotnet script` tool first, then fallback to compile with `csc`
        // Method 1: Use dotnet script (if available)
        try
        {
            var testInfo = new ProcessStartInfo
            {
                FileName = "dotnet",
                Arguments = "script --version",
                RedirectStandardOutput = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            using var testProcess = Process.Start(testInfo);
            await testProcess!.WaitForExitAsync();
            
            if (testProcess.ExitCode == 0)
            {
                // Use dotnet script
                var scriptInfo = new ProcessStartInfo
                {
                    FileName = "dotnet",
                    Arguments = $"script \"{codePath}\"",
                    WorkingDirectory = tempDir,
                    RedirectStandardInput = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    UseShellExecute = false,
                    CreateNoWindow = true
                };
                return await RunProcessAsync(scriptInfo, input, tempDir, isDirectory: true);
            }
        }
        catch { /* dotnet-script not available, try other methods */ }

        // Method 2: Use mcs (Mono C# compiler) if available
        try
        {
            var exePath = Path.Combine(tempDir, "Program.exe");
            var compileInfo = new ProcessStartInfo
            {
                FileName = "mcs",
                Arguments = $"-out:\"{exePath}\" \"{codePath}\"",
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };

            using var compileProcess = Process.Start(compileInfo);
            var compileError = await compileProcess!.StandardError.ReadToEndAsync();
            await compileProcess.WaitForExitAsync();

            if (compileProcess.ExitCode != 0)
            {
                try { Directory.Delete(tempDir, true); } catch { }
                return new CodeExecutionResult { Success = false, Error = $"Compilation Error:\n{compileError}" };
            }

            // Run with mono
            var runInfo = new ProcessStartInfo
            {
                FileName = "mono",
                Arguments = $"\"{exePath}\"",
                WorkingDirectory = tempDir,
                RedirectStandardInput = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };

            return await RunProcessAsync(runInfo, input, tempDir, isDirectory: true);
        }
        catch 
        { 
            try { Directory.Delete(tempDir, true); } catch { }
            return new CodeExecutionResult 
            { 
                Success = false, 
                Error = "C# execution requires either 'dotnet-script' tool or 'mcs/mono' compiler. Please install one of them." 
            }; 
        }
    }

    private async Task<CodeExecutionResult> ExecuteJavaAsync(string code, string input)
    {
        // Create temp directory for Java compilation
        var tempDir = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString());
        Directory.CreateDirectory(tempDir);
        var codePath = Path.Combine(tempDir, "Solution.java");
        await File.WriteAllTextAsync(codePath, code);

        // Compile
        var compileInfo = new ProcessStartInfo
        {
            FileName = "javac",
            Arguments = "Solution.java",
            WorkingDirectory = tempDir,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        using var compileProcess = new Process { StartInfo = compileInfo };
        compileProcess.Start();
        var compileError = await compileProcess.StandardError.ReadToEndAsync();
        await compileProcess.WaitForExitAsync();

        if (compileProcess.ExitCode != 0)
        {
            try { Directory.Delete(tempDir, true); } catch { }
            return new CodeExecutionResult { Success = false, Error = $"Compilation Error:\n{compileError}" };
        }

        // Run
        var runInfo = new ProcessStartInfo
        {
            FileName = "java",
            Arguments = "Solution",
            WorkingDirectory = tempDir,
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        return await RunProcessAsync(runInfo, input, tempDir, isDirectory: true);
    }

    private async Task<CodeExecutionResult> ExecuteCppAsync(string code, string input)
    {
        var codePath = Path.GetTempFileName();
        var exePath = codePath + ".out";
        await File.WriteAllTextAsync(codePath + ".cpp", code);

        // Compile with g++
        var compileInfo = new ProcessStartInfo
        {
            FileName = "g++",
            Arguments = $"-o \"{exePath}\" \"{codePath}.cpp\"",
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        using var compileProcess = new Process { StartInfo = compileInfo };
        compileProcess.Start();
        var compileError = await compileProcess.StandardError.ReadToEndAsync();
        await compileProcess.WaitForExitAsync();

        if (compileProcess.ExitCode != 0)
        {
            try { File.Delete(codePath + ".cpp"); } catch { }
            return new CodeExecutionResult { Success = false, Error = $"Compilation Error:\n{compileError}" };
        }

        // Run
        var runInfo = new ProcessStartInfo
        {
            FileName = exePath,
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        var result = await RunProcessAsync(runInfo, input, codePath + ".cpp");
        try { File.Delete(exePath); } catch { }
        return result;
    }

    private async Task<CodeExecutionResult> ExecuteCAsync(string code, string input)
    {
        var codePath = Path.GetTempFileName();
        var exePath = codePath + ".out";
        await File.WriteAllTextAsync(codePath + ".c", code);

        // Compile with gcc
        var compileInfo = new ProcessStartInfo
        {
            FileName = "gcc",
            Arguments = $"-o \"{exePath}\" \"{codePath}.c\"",
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        using var compileProcess = new Process { StartInfo = compileInfo };
        compileProcess.Start();
        var compileError = await compileProcess.StandardError.ReadToEndAsync();
        await compileProcess.WaitForExitAsync();

        if (compileProcess.ExitCode != 0)
        {
            try { File.Delete(codePath + ".c"); } catch { }
            return new CodeExecutionResult { Success = false, Error = $"Compilation Error:\n{compileError}" };
        }

        // Run
        var runInfo = new ProcessStartInfo
        {
            FileName = exePath,
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        var result = await RunProcessAsync(runInfo, input, codePath + ".c");
        try { File.Delete(exePath); } catch { }
        return result;
    }

    private async Task<CodeExecutionResult> RunProcessAsync(ProcessStartInfo startInfo, string input, string tempFilePath, bool isDirectory = false)
    {
        var stopwatch = Stopwatch.StartNew();
        using var process = new Process { StartInfo = startInfo };
        
        var outputBuilder = new StringBuilder();
        var errorBuilder = new StringBuilder();

        process.OutputDataReceived += (sender, e) => { if (e.Data != null) outputBuilder.AppendLine(e.Data); };
        process.ErrorDataReceived += (sender, e) => { if (e.Data != null) errorBuilder.AppendLine(e.Data); };

        process.Start();
        process.BeginOutputReadLine();
        process.BeginErrorReadLine();

        if (!string.IsNullOrEmpty(input))
        {
            await process.StandardInput.WriteLineAsync(input);
        }
        process.StandardInput.Close();

        using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
        var completed = true;
        try 
        {
            await process.WaitForExitAsync(cts.Token);
        }
        catch (OperationCanceledException)
        {
            completed = false;
        }

        stopwatch.Stop();

        // Cleanup
        try 
        { 
            if (isDirectory && Directory.Exists(tempFilePath))
                Directory.Delete(tempFilePath, true);
            else if (File.Exists(tempFilePath)) 
                File.Delete(tempFilePath); 
        } catch { }

        if (!completed)
        {
            process.Kill();
            return new CodeExecutionResult 
            { 
                Success = false, 
                Error = "Time Limit Exceeded", 
                ExecutionTimeMs = 5000 
            };
        }

        return new CodeExecutionResult
        {
            Success = process.ExitCode == 0,
            Output = outputBuilder.ToString().Trim(),
            Error = errorBuilder.ToString().Trim(),
            ExecutionTimeMs = stopwatch.ElapsedMilliseconds
        };
    }
}
