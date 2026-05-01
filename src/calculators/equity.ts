import type { PporDetails, EquityResult } from '../types'
import { MAX_LVR_WITHOUT_LMI } from '../data/constants'

export function calculateEquity(ppor: PporDetails): EquityResult {
  const { propertyValue, outstandingLoan } = ppor

  if (propertyValue <= 0) {
    return {
      currentLvr: 0,
      usableEquity: 0,
      lvrAfterEquityRelease: 0,
      maxEquityRelease: 0,
      pporValue: propertyValue,
      pporLoan: outstandingLoan,
    }
  }

  const currentLvr = outstandingLoan / propertyValue
  const maxBorrowAgainstPpor = propertyValue * MAX_LVR_WITHOUT_LMI
  const maxEquityRelease = Math.max(0, maxBorrowAgainstPpor - outstandingLoan)

  return {
    currentLvr,
    usableEquity: maxEquityRelease,
    lvrAfterEquityRelease: maxEquityRelease > 0 ? MAX_LVR_WITHOUT_LMI : currentLvr,
    maxEquityRelease,
    pporValue: propertyValue,
    pporLoan: outstandingLoan,
  }
}
