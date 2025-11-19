package main

import (
	"bufio"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
)

type CoverageReport struct {
	TotalCoverage   float64
	PackageCoverage map[string]float64
	UncoveredLines  []UncoveredLine
	Threshold       float64
}

type UncoveredLine struct {
	File     string
	Line     int
	Function string
}

func generateCoverageReport(coverageFile string) (*CoverageReport, error) {
	file, err := os.Open(coverageFile)
	if err != nil {
		return nil, err
	}
	defer file.Close()

	report := &CoverageReport{
		PackageCoverage: make(map[string]float64),
		Threshold:       95.0,
	}

	scanner := bufio.NewScanner(file)

	type pkgStat struct {
		total   int
		covered int
	}

	packageStats := make(map[string]*pkgStat)

	totalStatements := 0
	coveredStatements := 0

	for scanner.Scan() {
		line := scanner.Text()
		if strings.HasPrefix(line, "mode:") {
			continue
		}

		fields := strings.Fields(line)
		if len(fields) != 3 {
			continue
		}

		location := fields[0]
		statementsStr := fields[1]
		countStr := fields[2]

		statements, err := strconv.Atoi(statementsStr)
		if err != nil {
			return nil, fmt.Errorf("invalid statements value in coverage profile: %w", err)
		}

		count, err := strconv.Atoi(countStr)
		if err != nil {
			return nil, fmt.Errorf("invalid count value in coverage profile: %w", err)
		}

		filePath, lineNumber := parseLocation(location)

		pkgPath := filepath.Dir(filePath)
		if pkgPath == "." {
			pkgPath = filepath.Base(filePath)
		}

		stat := packageStats[pkgPath]
		if stat == nil {
			stat = &pkgStat{}
			packageStats[pkgPath] = stat
		}

		stat.total += statements
		totalStatements += statements

		if count > 0 {
			stat.covered += statements
			coveredStatements += statements
		} else {
			report.UncoveredLines = append(report.UncoveredLines, UncoveredLine{
				File:     filePath,
				Line:     lineNumber,
				Function: "",
			})
		}
	}

	if err := scanner.Err(); err != nil {
		return nil, err
	}

	if totalStatements > 0 {
		report.TotalCoverage = float64(coveredStatements) / float64(totalStatements) * 100
	}

	for pkg, stat := range packageStats {
		if stat.total == 0 {
			report.PackageCoverage[pkg] = 0
			continue
		}
		report.PackageCoverage[pkg] = float64(stat.covered) / float64(stat.total) * 100
	}

	return report, nil
}

func parseLocation(location string) (string, int) {
	parts := strings.Split(location, ":")
	if len(parts) != 2 {
		return location, 0
	}

	filePath := parts[0]
	lineSpec := parts[1]

	segment := strings.Split(lineSpec, ",")
	if len(segment) == 0 {
		return filePath, 0
	}

	start := segment[0]
	lineParts := strings.Split(start, ".")
	if len(lineParts) == 0 {
		return filePath, 0
	}

	lineNumber, err := strconv.Atoi(lineParts[0])
	if err != nil {
		return filePath, 0
	}

	return filePath, lineNumber
}

func main() {
	coverageFile := "coverage.out"
	if len(os.Args) > 1 {
		coverageFile = os.Args[1]
	}

	report, err := generateCoverageReport(coverageFile)
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to generate coverage report: %v\n", err)
		os.Exit(1)
	}

	fmt.Printf("Total Coverage: %.2f%% (threshold: %.2f%%)\n", report.TotalCoverage, report.Threshold)

	packages := make([]string, 0, len(report.PackageCoverage))
	for pkg := range report.PackageCoverage {
		packages = append(packages, pkg)
	}
	sort.Strings(packages)

	fmt.Println("\nCoverage by package:")
	for _, pkg := range packages {
		fmt.Printf("  %-40s %.2f%%\n", pkg, report.PackageCoverage[pkg])
	}

	if len(report.UncoveredLines) > 0 {
		fmt.Println("\nUncovered lines:")
		sort.Slice(report.UncoveredLines, func(i, j int) bool {
			if report.UncoveredLines[i].File == report.UncoveredLines[j].File {
				return report.UncoveredLines[i].Line < report.UncoveredLines[j].Line
			}
			return report.UncoveredLines[i].File < report.UncoveredLines[j].File
		})
		for _, line := range report.UncoveredLines {
			fmt.Printf("  %s:%d\n", line.File, line.Line)
		}
	} else {
		fmt.Println("\nAll instrumented statements covered.")
	}

	if report.TotalCoverage < report.Threshold {
		fmt.Fprintf(os.Stderr, "coverage %.2f%% is below threshold %.2f%%\n", report.TotalCoverage, report.Threshold)
		os.Exit(1)
	}
}
